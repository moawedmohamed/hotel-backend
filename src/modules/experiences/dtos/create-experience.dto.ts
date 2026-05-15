/* eslint-disable prettier/prettier */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Length,
} from 'class-validator';

export class CreateExperienceDto {
  @ApiProperty({ description: 'Experience title.', example: 'Desert Safari' })
  @IsString()
  @IsNotEmpty()
  @Length(2, 150)
  title!: string;

  @ApiPropertyOptional({ description: 'Experience description.', example: 'Sunset dune ride with dinner.' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Price per person.', example: 75.5 })
  @IsNumber()
  @IsPositive()
  price!: number;

  @ApiProperty({ description: 'Duration in minutes.', example: 180 })
  @IsInt()
  @IsPositive()
  durationMinutes!: number;

  @ApiPropertyOptional({ description: 'Maximum capacity.', example: 10 })
  @IsOptional()
  @IsInt()
  @IsPositive()
  maxCapacity?: number;

  @ApiPropertyOptional({ description: 'Whether experience is active.', example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Experience images list.',
    type: [String],
    example: ['https://cdn.example.com/experiences/21/cover.jpg'],
  })
  @IsOptional()
  @IsArray()
  images?: string[];

  @ApiProperty({ description: 'Hotel ID that owns the experience.', example: 3 })
  @IsInt()
  @IsPositive()
  hotelId!: number;
}