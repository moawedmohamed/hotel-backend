/* eslint-disable prettier/prettier */
import { Type } from 'class-transformer';
import {
  IsDate,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  MinDate,
} from 'class-validator';

export class CreateReservationDto {
  @IsInt()
  @IsPositive()
  guestId!: number;

  @IsInt()
  @IsPositive()
  roomId!: number;

  @Type(() => Date) // التحويل السحري من String إلى Date Object
  @IsDate()
  @IsNotEmpty()
  @MinDate(new Date(), { message: 'Check-in date cannot be in the past' }) // أمان إضافي
  checkIn!: Date; // تغير النوع هنا لـ Date

  @Type(() => Date)
  @IsDate()
  @IsNotEmpty()
  checkOut!: Date; // تغير النوع هنا لـ Date

  @IsOptional()
  @IsString()
  notes?: string;
}