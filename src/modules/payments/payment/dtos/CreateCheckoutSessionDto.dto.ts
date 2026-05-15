/* eslint-disable prettier/prettier */
import { ApiProperty } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';

export class CreateCheckoutSessionDto {
    @ApiProperty({ description: 'Reservation ID to start checkout for.', example: 120 })
    @IsNumber()
    reservationId!: number;
}
