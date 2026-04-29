/* eslint-disable prettier/prettier */
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { PaymentStatus } from 'src/utils/enums';

export class CreatePaymentIntentDto {
    @IsNumber()
    userId!: number;

    @IsString()
    stripePaymentIntentId!: string;

    @IsEnum(PaymentStatus)
    @IsOptional()
    status?: PaymentStatus = PaymentStatus.PENDING;

    @IsNumber()
    amount!: number;

    @IsString()
    currency!: string;
}