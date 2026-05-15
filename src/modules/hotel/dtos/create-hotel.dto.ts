/* eslint-disable prettier/prettier */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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
    @ApiProperty({ description: 'Hotel name.', example: 'Sunrise Resort' })
    @IsString()
    @IsNotEmpty()
    name!: string;

    @ApiPropertyOptional({ description: 'Hotel description.', example: 'Luxury resort by the sea.' })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiProperty({ description: 'City name.', example: 'Hurghada' })
    @IsString()
    @IsNotEmpty()
    city!: string;

    @ApiProperty({ description: 'Country name.', example: 'Egypt' })
    @IsString()
    @IsNotEmpty()
    country!: string;

    @ApiProperty({ description: 'Street address.', example: 'El Corniche Road' })
    @IsString()
    @IsNotEmpty()
    address!: string;

    @ApiPropertyOptional({ description: 'Latitude coordinate.', example: 27.2579 })
    @Type(() => Number)
    @IsNumber()
    @IsOptional()
    latitude?: number;

    @ApiPropertyOptional({ description: 'Longitude coordinate.', example: 33.8116 })
    @Type(() => Number)
    @IsNumber()
    @IsOptional()
    longitude?: number;

    @ApiPropertyOptional({ description: 'Star rating (0-5).', example: 5 })
    @IsNumber()
    @Min(0)
    @Max(5)
    @IsOptional()
    stars?: number;

    @ApiPropertyOptional({
        description: 'Hotel images list.',
        type: [String],
        example: ['https://cdn.example.com/hotels/3/cover.jpg'],
    })
    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    images?: string[];

    @ApiPropertyOptional({ description: 'Whether hotel is active.', example: true })
    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}