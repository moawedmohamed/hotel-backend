/* eslint-disable prettier/prettier */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsNumber,
  IsString,
  IsBoolean,
  IsArray,
  IsOptional,
  Min,
  IsNotEmpty,
} from 'class-validator';

export class UpdateRoomDto {
  @ApiPropertyOptional({ description: 'Room ID.', example: 12 })
  @IsNumber()
  @IsOptional()
  id?: number;

  @ApiPropertyOptional({ description: 'Room title.', example: 'Deluxe Sea View' })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional({ description: 'Room description.', example: 'Spacious room with balcony.' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Nightly price.', example: 199.99, type: Number })
  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  price!: number;

  @ApiPropertyOptional({ description: 'Maximum occupancy.', example: 2 })
  @IsNumber()
  @IsOptional()
  @Min(1)
  capacity?: number;

  @ApiPropertyOptional({
    description: 'List of room image URLs.',
    type: [String],
    example: ['https://cdn.example.com/rooms/405-1.jpg'],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  images?: string[];

  @ApiPropertyOptional({
    description: 'List of amenities.',
    type: [String],
    example: ['wifi', 'air_conditioning'],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  amenities?: string[];

  @ApiPropertyOptional({ description: 'Hotel ID that owns the room.', example: 3 })
  @IsNumber()
  @IsOptional()
  hotelId?: number;

  @ApiPropertyOptional({ description: 'Availability status.', example: true })
  @IsBoolean()
  @IsOptional()
  isAvailable?: boolean;

  @ApiPropertyOptional({ description: 'Creation timestamp.', example: '2026-05-15T10:00:00.000Z' })
  @IsOptional()
  createdAt?: Date;
}
