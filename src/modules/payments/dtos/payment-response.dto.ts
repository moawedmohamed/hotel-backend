import { ApiProperty } from '@nestjs/swagger';
import { Payment } from '../payment/payment.entity';
import { PaymentMethod, PaymentStatus } from 'src/utils/enums';
import { ReservationResponseDto } from 'src/modules/reservations/dtos/reservation-response.dto';

export class PaymentResponseDto {
    @ApiProperty({ description: 'Payment ID.', example: 77 })
    id!: number;

    @ApiProperty({ description: 'Payment amount.', example: 199.99 })
    amount!: number;

    @ApiProperty({ description: 'Payment method.', enum: PaymentMethod, nullable: true, example: PaymentMethod.CREDIT_CARD })
    paymentMethod?: PaymentMethod | null;

    @ApiProperty({ description: 'Payment status.', enum: PaymentStatus, example: PaymentStatus.COMPLETED })
    status!: PaymentStatus;

    @ApiProperty({ description: 'Transaction ID.', example: 'ch_3NnJvzB2', nullable: true })
    transactionId?: string | null;

    @ApiProperty({ description: 'Receipt URL.', example: 'https://pay.stripe.com/receipts/acct_123/123', nullable: true })
    receiptUrl?: string | null;

    @ApiProperty({ description: 'Payment notes.', example: 'Paid at check-in', nullable: true })
    notes?: string | null;

    @ApiProperty({ description: 'Paid timestamp.', example: '2026-05-15T10:00:00.000Z', nullable: true })
    paidAt?: Date | null;

    @ApiProperty({ description: 'Refunded timestamp.', example: '2026-05-16T10:00:00.000Z', nullable: true })
    refundedAt?: Date | null;

    @ApiProperty({ description: 'Stripe session ID.', example: 'cs_test_123', nullable: true })
    stripeSessionId?: string | null;

    @ApiProperty({ description: 'Stripe payment intent ID.', example: 'pi_123', nullable: true })
    stripePaymentIntentId?: string | null;

    @ApiProperty({ description: 'Stripe event ID.', example: 'evt_123', nullable: true })
    stripeEventId?: string | null;

    @ApiProperty({ description: 'Currency.', example: 'usd' })
    currency!: string;

    @ApiProperty({ description: 'Reservation ID.', example: 120 })
    reservationId!: number;

    @ApiProperty({ description: 'Reservation details.', type: ReservationResponseDto, nullable: true })
    reservation?: ReservationResponseDto;

    @ApiProperty({ description: 'Creation timestamp.', example: '2026-05-15T10:00:00.000Z' })
    createdAt!: Date;

    @ApiProperty({ description: 'Last update timestamp.', example: '2026-05-15T10:00:00.000Z' })
    updatedAt!: Date;

    static fromEntity(payment: Payment): PaymentResponseDto {
        const dto = new PaymentResponseDto();
        dto.id = payment.id;
        dto.amount = Number(payment.amount);
        dto.paymentMethod = payment.paymentMethod ?? null;
        dto.status = payment.status;
        dto.transactionId = payment.transactionId ?? null;
        dto.receiptUrl = payment.receiptUrl ?? null;
        dto.notes = payment.notes ?? null;
        dto.paidAt = payment.paidAt ?? null;
        dto.refundedAt = payment.refundedAt ?? null;
        dto.stripeSessionId = payment.stripeSessionId ?? null;
        dto.stripePaymentIntentId = payment.stripePaymentIntentId ?? null;
        dto.stripeEventId = payment.stripeEventId ?? null;
        dto.currency = payment.currency;
        dto.reservationId = payment.reservationId;
        dto.reservation = payment.reservation
            ? ReservationResponseDto.fromEntity(payment.reservation)
            : undefined;
        dto.createdAt = payment.createdAt;
        dto.updatedAt = payment.updatedAt;
        return dto;
    }
}
