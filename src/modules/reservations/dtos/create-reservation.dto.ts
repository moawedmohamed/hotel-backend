/* eslint-disable prettier/prettier */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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
  @ApiProperty({ description: 'Guest ID creating the reservation.', example: 8 })
  @IsInt()
  @IsPositive()
  guestId!: number;

  @ApiProperty({ description: 'Room ID to reserve.', example: 12 })
  @IsInt()
  @IsPositive()
  roomId!: number;

  @ApiProperty({
    description: 'Check-in date (ISO 8601).',
    example: '2026-06-01',
    type: String,
  })
  @Type(() => Date) // التحويل السحري من String إلى Date Object
  @IsDate()
  @IsNotEmpty()
  @MinDate(new Date(), { message: 'Check-in date cannot be in the past' }) // أمان إضافي
  checkIn!: Date; // تغير النوع هنا لـ Date

  @ApiProperty({
    description: 'Check-out date (ISO 8601).',
    example: '2026-06-05',
    type: String,
  })
  @Type(() => Date)
  @IsDate()
  @IsNotEmpty()
  checkOut!: Date; // تغير النوع هنا لـ Date

  @ApiPropertyOptional({
    description: 'Optional notes for the reservation.',
    example: 'Late check-in after 10pm',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}