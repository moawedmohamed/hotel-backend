/* eslint-disable prettier/prettier */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsOptional,
  IsString,
} from 'class-validator';
import { PaymentMethod } from 'src/utils/enums';

export class CreatePaymentDto {
  @ApiProperty({ description: 'Reservation ID to pay for.', example: 120 })
  @IsInt()
  @IsPositive()
  reservationId!: number;

  @ApiProperty({ description: 'Payment method.', enum: PaymentMethod, example: PaymentMethod.CREDIT_CARD })
  @IsEnum(PaymentMethod)
  @IsNotEmpty()
  paymentMethod!: PaymentMethod;

  @ApiPropertyOptional({ description: 'Optional payment notes.', example: 'Paid at check-in' })
  @IsOptional()
  @IsString()
  notes?: string;
}