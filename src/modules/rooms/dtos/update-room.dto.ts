/* eslint-disable prettier/prettier */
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
  @IsNumber()
  @IsOptional()
  id?: number;

  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  price!: number;

  @IsNumber()
  @IsOptional()
  @Min(1)
  capacity?: number;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  images?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  amenities?: string[];

  @IsNumber()
  @IsOptional()
  hotelId?: number;

  @IsBoolean()
  @IsOptional()
  isAvailable?: boolean;

  @IsOptional()
  createdAt?: Date;
}
