/* eslint-disable prettier/prettier */
import { Inject, Injectable, Logger } from "@nestjs/common";
import { Payment } from "./payment.entity";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { STRIPE_CLIENT } from "../stripe/stripe.module";
import { ConfigService } from "@nestjs/config";
import Stripe from 'stripe';
import { CreateCheckoutSessionDto } from "./dtos/CreateCheckoutSessionDto.dto";
import { PaymentStatus } from "src/utils/enums";
import { CreatePaymentIntentDto } from "./dtos/createPaymentIntent.dto";

@Injectable()
export class PaymentService {
    private readonly logger = new Logger(PaymentService.name);
    constructor(
        @Inject(STRIPE_CLIENT) private readonly stripe: Stripe.Stripe,
        @InjectRepository(Payment)
        private readonly paymentRepository: Repository<Payment>,
        private readonly configService: ConfigService,
    ) { }
    public async createCheckoutSession(dto: CreateCheckoutSessionDto) {
        const baseUrl = this.configService.getOrThrow<string>('APP_BASE_URL')
        const session = await this.stripe.checkout.sessions.create({
            mode: 'payment',
            line_items: [{ price: dto.priceId, quantity: 1 }],
            success_url: `${baseUrl}/payments/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${baseUrl}/payments/cancel`,
            metadata: {
                userId: dto.userId.toString(),
                reservationId: dto.reservationId.toString(),
            },
        })
        await this.paymentRepository.save(
            this.paymentRepository.create({
                userId: dto.userId,
                reservationId: dto.reservationId,
                stripeSessionId: session.id,
                status: PaymentStatus.PENDING,
                currency: session.currency ?? 'usd',
            })
        )
        return session;

    }
    public async createPaymentIntent(dto: CreatePaymentIntentDto) {
        const intent = await this.stripe.paymentIntents.create({
            amount: dto.amount,
            currency: dto.currency,
            automatic_payment_methods: { enabled: true },
            metadata: { userId: dto.userId.toString() }
        })
        await this.paymentRepository.save(
            this.paymentRepository.create({
                userId: dto.userId,
                stripePaymentIntentId: intent.id,
                status: PaymentStatus.PENDING,
                currency: intent.currency ?? 'usd',
                amount: intent.amount ?? 0,
            })
        )
        return intent;

    }
    public async handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
        const paymentIntentId =
            (session as { payment_intent?: string | Stripe.PaymentIntent | null }).payment_intent;

        await this.paymentRepository.update(
            { stripeSessionId: session.id },
            {
                status: PaymentStatus.COMPLETED,
                amount: session.total_details,
                paidAt: new Date(),
                stripePaymentIntentId: typeof paymentIntentId === 'string' ? paymentIntentId : null,
            }
        )
    }
}
