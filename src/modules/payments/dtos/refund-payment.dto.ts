/* eslint-disable prettier/prettier */
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class RefundPaymentDto {
  @ApiPropertyOptional({ description: 'Refund reason.', example: 'Customer cancelled reservation' })
  @IsOptional()
  @IsString()
  reason?: string;
}