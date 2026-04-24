/* eslint-disable prettier/prettier */
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';

export class CreateReservationDto {
  @IsInt()
  @IsPositive()
  roomId!: number;

  @IsDateString()
  @IsNotEmpty()
  checkIn!: string;

  @IsDateString()
  @IsNotEmpty()
  checkOut!: string;

  @IsOptional()
  @IsString()
  notes?: string;
}