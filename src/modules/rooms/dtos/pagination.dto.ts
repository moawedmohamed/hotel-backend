import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';

/* eslint-disable prettier/prettier */
export class PaginationDto {
    @ApiPropertyOptional({ description: 'Page number.', example: 1 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    page?: number;

    @ApiPropertyOptional({ description: 'Items per page.', example: 10 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    limit?: number;

}