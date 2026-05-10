/* eslint-disable prettier/prettier */
import { IsNumber, IsOptional, IsString, IsUrl } from "class-validator";

export class CreateCheckoutSessionDto {
    @IsNumber()
    reservationId!: number;
}
