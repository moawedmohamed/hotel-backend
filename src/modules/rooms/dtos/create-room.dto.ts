/* eslint-disable prettier/prettier */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsNumber,
  IsString,
  IsNotEmpty,
  IsArray,
  IsOptional,
  Min,
  IsEnum,
} from 'class-validator';
import { RoomType } from 'src/utils/enums';

export class CreateRoomDto {
  @ApiProperty({ description: 'Room title.', example: 'Deluxe Sea View' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiPropertyOptional({
    description: 'Room description.',
    example: 'Spacious room with balcony and sea view.',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Nightly price.', example: 199.99, type: Number })
  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  price!: number;

  @ApiProperty({ description: 'Room number within the hotel.', example: 405 })
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  roomNumber!: number;

  @ApiProperty({ description: 'Maximum occupancy.', example: 2 })
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  capacity!: number;

  @ApiProperty({
    description: 'List of room image URLs.',
    type: [String],
    example: ['https://cdn.example.com/rooms/405-1.jpg'],
  })
  @IsArray()
  @IsString({ each: true })
  images!: string[];


  @ApiPropertyOptional({
    description: 'List of amenities.',
    type: [String],
    example: ['wifi', 'air_conditioning'],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  amenities?: string[];

  @ApiProperty({ description: 'Hotel ID that owns the room.', example: 3 })
  @IsNumber()
  @IsNotEmpty()
  hotelId!: number;


  @ApiProperty({ description: 'Room type.', enum: RoomType, example: RoomType.DOUBLE })
  @IsEnum(RoomType)
  type!: RoomType;
}
