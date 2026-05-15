import { ApiProperty } from '@nestjs/swagger';

export class CheckoutSessionResponseDto {
    @ApiProperty({ description: 'Stripe checkout session ID.', example: 'cs_test_123' })
    id!: string;

    @ApiProperty({ description: 'Payment status for the session.', example: 'unpaid', nullable: true })
    payment_status?: string | null;

    @ApiProperty({ description: 'Session status.', example: 'open', nullable: true })
    status?: string | null;

    @ApiProperty({ description: 'Checkout URL.', example: 'https://checkout.stripe.com/pay/cs_test_123', nullable: true })
    url?: string | null;
}
