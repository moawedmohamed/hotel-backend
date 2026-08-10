/* eslint-disable prettier/prettier */
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Length,
} from 'class-validator';
import { RoomType } from 'src/utils/enums';

export class ManageRoomDto {
  @ApiPropertyOptional({ description: 'Room title.', example: 'Deluxe Sea View' })
  @IsOptional()
  @IsString()
  @Length(2, 150)
  title?: string;

  @ApiPropertyOptional({ description: 'Room description.', example: 'Spacious room with balcony.' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Nightly price.', example: 199.99 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  price?: number;

  @ApiPropertyOptional({ description: 'Maximum occupancy.', example: 2 })
  @IsOptional()
  @IsInt()
  @IsPositive()
  capacity?: number;

  @ApiPropertyOptional({ description: 'Room number.', example: 405 })
  @IsOptional()
  @IsInt()
  @IsPositive()
  roomNumber?: number;

  @ApiPropertyOptional({ description: 'Availability status.', example: true })
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;

  @ApiPropertyOptional({ description: 'Room type.', enum: RoomType, example: RoomType.DOUBLE })
  @IsOptional()
  @IsEnum(RoomType)
  type?: RoomType;

  @ApiPropertyOptional({ description: 'Hotel ID that owns the room.', example: 3 })
  @IsOptional()
  @IsInt()
  @IsPositive()
  hotelId?: number;
}