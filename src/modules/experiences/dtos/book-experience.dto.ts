/* eslint-disable prettier/prettier */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';

export class BookExperienceDto {
  @ApiProperty({ description: 'Experience ID to book.', example: 21 })
  @IsInt()
  @IsPositive()
  experienceId!: number;

  @ApiProperty({ description: 'Booking date (ISO 8601).', example: '2026-06-01' })
  @IsDateString()
  @IsNotEmpty()
  bookingDate!: string;

  @ApiPropertyOptional({ description: 'Number of persons.', example: 2 })
  @IsOptional()
  @IsInt()
  @IsPositive()
  numberOfPersons?: number;

  @ApiPropertyOptional({ description: 'Optional notes.', example: 'Vegetarian dinner option.' })
  @IsOptional()
  @IsString()
  notes?: string;
}