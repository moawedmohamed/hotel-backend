import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { ReportRange } from "src/utils/enums";

/* eslint-disable prettier/prettier */
export class ReportQueryDto {
    @ApiProperty({ description: 'Report range.', enum: ReportRange, example: ReportRange.MONTH })
    @IsEnum(ReportRange)
    range!: ReportRange
}