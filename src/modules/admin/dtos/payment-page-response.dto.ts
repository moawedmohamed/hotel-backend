import { ApiProperty } from '@nestjs/swagger';
import { PaymentResponseDto } from 'src/modules/payments/dtos/payment-response.dto';

export class PaymentPageResponseDto {
    @ApiProperty({ type: [PaymentResponseDto] })
    data!: PaymentResponseDto[];

    @ApiProperty({ description: 'Total items.', example: 120 })
    total!: number;

    @ApiProperty({ description: 'Current page.', example: 1 })
    page!: number;

    @ApiProperty({ description: 'Items per page.', example: 10 })
    limit!: number;

    @ApiProperty({ description: 'Total pages.', example: 12 })
    totalPages!: number;
}
