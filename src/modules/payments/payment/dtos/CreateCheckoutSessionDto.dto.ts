/* eslint-disable prettier/prettier */
import { IsNumber, IsOptional, IsString, IsUrl } from "class-validator";

export class CreateCheckoutSessionDto {
    
    @IsNumber()
    guestId!: number;

    @IsNumber()
    reservationId!: number;

    @IsOptional()
    @IsUrl()
    successUrl?: string;

    @IsOptional()
    @IsUrl()
    cancelUrl?: string;
}
