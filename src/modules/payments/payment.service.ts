/* eslint-disable prettier/prettier */
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment, PaymentMethod, PaymentStatus } from './payment.entity';
import { Reservation } from '../reservations/reservation.entity';
import { CreatePaymentDto } from './dtos/create-payment.dto';
import { RefundPaymentDto } from './dtos/refund-payment.dto';
import * as crypto from 'crypto';

const RESERVATION_STATUS = {
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
  CONFIRMED: 'confirmed',
} as const;

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(Reservation)
    private readonly reservationRepo: Repository<Reservation>,
  ) {}

  /**
   * Creates a payment for a reservation.
   * Amount is taken automatically from the reservation's total price.
   * Credit card payments are completed instantly.
   * Cash payments stay pending until confirmed by admin.
   * @param userId - The ID of the authenticated user.
   * @param body - Payment details including reservationId and method.
   * @returns The created payment record.
   * @throws NotFoundException if reservation not found.
   * @throws BadRequestException if reservation is not owned by user,
   *         already paid, or not in a valid state.
   */
  public async createPayment(
    userId: number,
    body: CreatePaymentDto,
  ): Promise<Payment> {
    const reservation = await this.reservationRepo.findOne({
      where: { id: body.reservationId },
    });
    if (!reservation) throw new NotFoundException('Reservation not found');
    if (reservation.userId !== userId)
      throw new BadRequestException('You are not authorized to pay for this reservation');
    if ((reservation.status as unknown as string) === RESERVATION_STATUS.CANCELLED)
      throw new BadRequestException('Cannot pay for a cancelled reservation');
    if ((reservation.status as unknown as string) === RESERVATION_STATUS.COMPLETED)
      throw new BadRequestException('Reservation is already completed');

    // Check if already paid
    const existingPayment = await this.paymentRepo.findOne({
      where: { reservationId: body.reservationId },
    });
    if (existingPayment)
      throw new BadRequestException('This reservation already has a payment');

    const payment = this.paymentRepo.create({
      userId,
      reservationId: body.reservationId,
      amount: reservation.totalPrice,
      paymentMethod: body.paymentMethod,
      notes: body.notes ?? null,
    });

    if (body.paymentMethod === PaymentMethod.CREDIT_CARD) {
      // Simulate credit card transaction
      payment.transactionId = crypto.randomBytes(16).toString('hex');
      payment.status = PaymentStatus.COMPLETED;
      payment.paidAt = new Date();

      // Update reservation status to confirmed
      reservation.status = RESERVATION_STATUS.CONFIRMED as Reservation['status'];
      await this.reservationRepo.save(reservation);
    } else {
      // Cash stays pending until admin confirms
      payment.status = PaymentStatus.PENDING;
    }

    return this.paymentRepo.save(payment);
  }

  /**
   * Retrieves the payment status for a specific payment.
   * Only the owner can view their payment.
   * @param paymentId - The ID of the payment.
   * @param userId - The ID of the authenticated user.
   * @returns The payment with reservation details.
   * @throws NotFoundException if payment not found.
   * @throws BadRequestException if user is not the owner.
   */
  public async getPaymentStatus(
    paymentId: number,
    userId: number,
  ): Promise<Payment> {
    const payment = await this.paymentRepo.findOne({
      where: { id: paymentId },
      relations: ['reservation'],
    });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.userId !== userId)
      throw new BadRequestException('You are not authorized to view this payment');
    return payment;
  }

  /**
   * Retrieves all payments of the authenticated user.
   * @param userId - The ID of the authenticated user.
   * @returns Array of payments with reservation details.
   */
  public async getMyPayments(userId: number): Promise<Payment[]> {
    return this.paymentRepo.find({
      where: { userId },
      relations: ['reservation'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Refunds a completed payment and cancels the reservation.
   * Only completed payments can be refunded.
   * @param paymentId - The ID of the payment to refund.
   * @param userId - The ID of the authenticated user.
   * @param body - Optional refund reason.
   * @returns The updated payment record.
   * @throws NotFoundException if payment not found.
   * @throws BadRequestException if payment is not completed or user is not the owner.
   */
  public async refundPayment(
    paymentId: number,
    userId: number,
    body: RefundPaymentDto,
  ): Promise<Payment> {
    const payment = await this.paymentRepo.findOne({
      where: { id: paymentId },
      relations: ['reservation'],
    });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.userId !== userId)
      throw new BadRequestException('You are not authorized to refund this payment');
    if (payment.status !== PaymentStatus.COMPLETED)
      throw new BadRequestException('Only completed payments can be refunded');

    // Refund payment
    payment.status = PaymentStatus.REFUNDED;
    payment.refundedAt = new Date();
    if (body.reason) payment.notes = `Refund reason: ${body.reason}`;

    // Cancel the reservation
    payment.reservation.status = RESERVATION_STATUS.CANCELLED as Reservation['status'];
    payment.reservation.cancelledAt = new Date();
    await this.reservationRepo.save(payment.reservation);

    return this.paymentRepo.save(payment);
  }

  /**
   * Retrieves all payments. Accessible by admin only.
   * @returns Array of all payments with user and reservation details.
   */
  public async getAllPayments(): Promise<Payment[]> {
    return this.paymentRepo.find({
      relations: ['user', 'reservation'],
      order: { createdAt: 'DESC' },
    });
  }
}