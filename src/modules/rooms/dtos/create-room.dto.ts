/* eslint-disable prettier/prettier */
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
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  price!: number;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  roomNumber!: number;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  capacity!: number;

  @IsArray()
  @IsString({ each: true })
  images!: string[];


  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  amenities?: string[];

  @IsNumber()
  @IsNotEmpty()
  hotelId!: number;


  @IsEnum(RoomType)
  type!: RoomType;
}
