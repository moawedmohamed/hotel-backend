import { ApiProperty } from '@nestjs/swagger';
import { PaymentStatus } from 'src/utils/enums';

export class PaymentStatusResponseDto {
    @ApiProperty({ description: 'Payment status.', enum: PaymentStatus, example: PaymentStatus.PENDING })
    status!: PaymentStatus;

    @ApiProperty({ description: 'Reservation ID linked to payment.', example: 120 })
    reservationId!: number;
}
