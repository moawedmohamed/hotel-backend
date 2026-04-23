/* eslint-disable prettier/prettier */
import { Type } from 'class-transformer';
import {
    IsString,
    IsNotEmpty,
    IsOptional,
    IsNumber,
    Min,
    Max,
    IsArray,
    IsBoolean,
} from 'class-validator';

export class CreateHotelDto {
    @IsString()
    @IsNotEmpty()
    name!: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsString()
    @IsNotEmpty()
    city!: string;

    @IsString()
    @IsNotEmpty()
    country!: string;

    @IsString()
    @IsNotEmpty()
    address!: string;

    @Type(() => Number)
    @IsNumber()
    @IsOptional()
    latitude?: number;

    @Type(() => Number)
    @IsNumber()
    @IsOptional()
    longitude?: number;

    @IsNumber()
    @Min(0)
    @Max(5)
    @IsOptional()
    stars?: number;

    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    images?: string[];

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}