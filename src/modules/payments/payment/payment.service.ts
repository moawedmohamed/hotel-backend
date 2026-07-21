/* eslint-disable prettier/prettier */
import { Inject, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { Payment } from "./payment.entity";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { STRIPE_CLIENT } from "../stripe/stripe.module";
import { ConfigService } from "@nestjs/config";
import Stripe from 'stripe';
import { CreateCheckoutSessionDto } from "./dtos/CreateCheckoutSessionDto.dto";
import { PaymentMethod, PaymentStatus, ReservationStatus } from "src/utils/enums";
import { Reservation } from "src/modules/reservations/reservation.entity";

@Injectable()
export class PaymentService {
    private readonly logger = new Logger(PaymentService.name);
    constructor(
        @Inject(STRIPE_CLIENT) private readonly stripe: Stripe,
        @InjectRepository(Payment)
        private readonly paymentRepository: Repository<Payment>,
        @InjectRepository(Reservation)
        private readonly reservationRepository: Repository<Reservation>,
        private readonly configService: ConfigService,
    ) { }
    public async createCheckoutSession(dto: CreateCheckoutSessionDto) {
        const backendBaseUrl = this.configService.getOrThrow<string>('BACKEND_BASE_URL')
        const baseUrl = backendBaseUrl.replace(/\/+$/, '')
        const reservation = await this.reservationRepository.findOne({ where: { id: dto.reservationId }, relations: ['guest'] })
        if (!reservation) {
            throw new NotFoundException('Reservation not found');
        }
        const session = await this.stripe.checkout.sessions.create({
            mode: 'payment',
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: 'Hotel Reservation'
                        },
                        unit_amount: Math.round(Number(reservation.totalPrice * 100))
                    },
                    quantity: 1
                }
            ],
            success_url: `${baseUrl}/api/payments/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${baseUrl}/api/payments/cancel`,
            metadata: {
                guestId: reservation.guestId.toString(),
                reservationId: dto.reservationId.toString(),
            },
        })
        await this.paymentRepository.save(
            this.paymentRepository.create({
                reservation: reservation,
                amount: reservation.totalPrice,
                stripeSessionId: session.id,
                status: PaymentStatus.PENDING,
                currency: session.currency ?? 'usd',
            })
        )
        return session;

    }

    // * Handle Stripe webhook events to update payment status
    public async handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {

        const payment = await this.paymentRepository.findOne({
            where: {
                stripeSessionId: session.id,
            }
        })
        if (!payment) {
            this.logger.warn(`Payment not found for session ${session.id}`)
            return;
        }
        if (payment.status === PaymentStatus.COMPLETED) {
            this.logger.warn(`Payment already completed for session ${session.id}`)
            return;
        }
        const paymentIntentId =
            (session as { payment_intent?: string | Stripe.PaymentIntent | null }).payment_intent;
        payment.status = PaymentStatus.COMPLETED;
        payment.amount = session.amount_total ?? 0;
        payment.currency = session.currency ?? 'usd';
        payment.paidAt = new Date();
        payment.notes = session.metadata?.notes ?? null;
        payment.transactionId = typeof session.payment_intent === 'string'
            ? session.payment_intent
            : null;
        payment.paymentMethod = session.payment_method_types?.[0] as Payment["paymentMethod"] ?? PaymentMethod.CARD
        payment.stripePaymentIntentId =
            typeof paymentIntentId === 'string'
                ? paymentIntentId
                : null;

        await this.paymentRepository.save(payment);
        await this.reservationRepository.update(
            { id: payment.reservationId },
            { status: ReservationStatus.CONFIRMED }
        );
        this.logger.log(`Payment completed for session ${session.id}`);
    }

    public async getPaymentStatusBySessionId(sessionId: string) {
        const payment = await this.paymentRepository.findOne({
            where: {
                stripeSessionId: sessionId,
            },
        });
        if (!payment) {
            throw new NotFoundException('Payment not found');
        }
        return {
            status: payment.status,
            reservationId: payment.reservationId,
        };
    }

}
