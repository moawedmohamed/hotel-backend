/* eslint-disable prettier/prettier */
import { IsNumber, IsOptional, IsString, IsUrl } from "class-validator";

export class CreateCheckoutSessionDto {
    @IsString()
    priceId!: string;

    @IsNumber()
    userId!: number;

    @IsNumber()
    reservationId!: number;

    @IsOptional()
    @IsUrl()
    successUrl?: string;

    @IsOptional()
    @IsUrl()
    cancelUrl?: string;
}