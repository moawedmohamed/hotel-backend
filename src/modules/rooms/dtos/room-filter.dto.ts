/* eslint-disable prettier/prettier */
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
    IsNumber,
    IsString,
    IsOptional,
    IsArray,
    Min,
} from 'class-validator';
export class RoomFilterDto {
    @ApiPropertyOptional({ description: 'Page number.', example: 1 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    page?: number = 1;

    @ApiPropertyOptional({ description: 'Items per page.', example: 10 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    limit?: number = 10;

    @ApiPropertyOptional({ description: 'Minimum price filter.', example: 100 })
    @IsOptional()
    @Type(() => Number)
    @Min(1)
    minPrice?: number;

    @ApiPropertyOptional({ description: 'Maximum price filter.', example: 400 })
    @IsOptional()
    @Type(() => Number)
    maxPrice?: number;

    @ApiPropertyOptional({
        description: 'Room type categories to filter by.',
        type: [String],
        example: ['single', 'double'],
    })
    @IsOptional()
    @Transform(({ value }: { value: string }) => {
        if (!value) return undefined;
        if (Array.isArray(value)) return value;
        return value.split(',');
    })
    @IsArray()
    categories?: string[];

    @ApiPropertyOptional({ description: 'Check-in date (ISO 8601).', example: '2026-06-01' })
    @IsOptional()
    @IsString()
    checkIn?: string;

    @ApiPropertyOptional({ description: 'Check-out date (ISO 8601).', example: '2026-06-05' })
    @IsOptional()
    @IsString()
    checkOut?: string;

    @ApiPropertyOptional({
        description: 'Amenities filter.',
        type: [String],
        example: ['wifi', 'pool'],
    })
    @IsOptional()
    @Transform(({ value }: { value: string }) => {
        if (!value) return undefined;
        if (Array.isArray(value)) return value;
        return value.split(',');
    })
    @IsArray()
    amenities?: string[];
}