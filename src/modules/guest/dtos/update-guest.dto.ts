/* eslint-disable prettier/prettier */
/* eslint-disable prettier/prettier */
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';

export class UpdateGuestDto {
  @ApiPropertyOptional({ description: 'Phone number.', example: '+12025550123' })
  @IsOptional()
  @IsString()
  @Matches(/^\+?[0-9]{7,15}$/, { message: 'Invalid phone number format' })
  phoneNumber?: string;

  @ApiPropertyOptional({ description: 'Nationality.', example: 'Egyptian' })
  @IsOptional()
  @IsString()
  @Length(2, 50)
  nationality?: string;

  @ApiPropertyOptional({ description: 'Passport number.', example: 'A12345678' })
  @IsOptional()
  @IsString()
  @Length(5, 50)
  passportNumber?: string;

  @ApiPropertyOptional({ description: 'Passport expiry date.', example: '2030-12-31' })
  @IsOptional()
  @IsDateString()
  passportExpiry?: string;

  @ApiPropertyOptional({ description: 'Street address.', example: '221B Baker Street' })
  @IsOptional()
  @IsString()
  @Length(5, 255)
  address?: string;
}