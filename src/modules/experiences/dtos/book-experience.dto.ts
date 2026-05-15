/* eslint-disable prettier/prettier */
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';

export class BookExperienceDto {
  @IsInt()
  @IsPositive()
  experienceId!: number;

  @IsDateString()
  @IsNotEmpty()
  bookingDate!: string;

  @IsOptional()
  @IsInt()
  @IsPositive()
  numberOfPersons?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}