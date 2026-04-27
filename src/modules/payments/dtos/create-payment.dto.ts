/* eslint-disable prettier/prettier */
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
  @IsInt()
  @IsPositive()
  reservationId!: number;

  @IsEnum(PaymentMethod)
  @IsNotEmpty()
  paymentMethod!: PaymentMethod;

  @IsOptional()
  @IsString()
  notes?: string;
}