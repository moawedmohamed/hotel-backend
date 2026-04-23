/* eslint-disable prettier/prettier */
import {
  IsNumber,
  IsString,
  IsNotEmpty,
  IsBoolean,
  IsArray,
  IsOptional,
  Min,
} from 'class-validator';

export class CreateRoomDto {
  @IsNumber()
  id!: number;

  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  price!: number;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  capacity!: number;

  @IsArray()
  @IsString({ each: true })
  images!: string[];

  @IsNumber()
  @IsNotEmpty()
  hotelId!: number;

  @IsBoolean()
  isAvailable!: boolean;

  @IsOptional()
  createdAt?: Date;
}