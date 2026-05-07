/* eslint-disable prettier/prettier */
import { Transform, Type } from 'class-transformer';
import {
    IsNumber,
    IsString,
    IsOptional,
    IsArray,
    Min,
} from 'class-validator';
export class RoomFilterDto {
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    page?: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    limit?: number = 10;

    @IsOptional()
    @Type(() => Number)
    @Min(1)
    minPrice?: number;

    @IsOptional()
    @Type(() => Number)
    maxPrice?: number;

    @IsOptional()
    @Transform(({ value }: { value: string }) => {
        if (!value) return undefined;
        if (Array.isArray(value)) return value;
        return value.split(',');
    })
    @IsArray()
    categories?: string[];

    @IsOptional()
    @IsString()
    checkIn?: string;

    @IsOptional()
    @IsString()
    checkOut?: string;

    @IsOptional()
    @Transform(({ value }: { value: string }) => {
        if (!value) return undefined;
        if (Array.isArray(value)) return value;
        return value.split(',');
    })
    @IsArray()
    amenities?: string[];
}