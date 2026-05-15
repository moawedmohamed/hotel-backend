/* eslint-disable prettier/prettier */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { PaymentStatus } from 'src/utils/enums';

export class CreatePaymentIntentDto {
    @ApiProperty({ description: 'User ID creating the payment intent.', example: 5 })
    @IsNumber()
    userId!: number;

    @ApiProperty({ description: 'Stripe payment intent ID.', example: 'pi_123' })
    @IsString()
    stripePaymentIntentId!: string;

    @ApiPropertyOptional({ description: 'Payment status.', enum: PaymentStatus, example: PaymentStatus.PENDING })
    @IsEnum(PaymentStatus)
    @IsOptional()
    status?: PaymentStatus = PaymentStatus.PENDING;

    @ApiProperty({ description: 'Amount to charge.', example: 199.99 })
    @IsNumber()
    amount!: number;

    @ApiProperty({ description: 'Currency code.', example: 'usd' })
    @IsString()
    currency!: string;
}