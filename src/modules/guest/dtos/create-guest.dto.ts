/* eslint-disable prettier/prettier */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';

export class CreateGuestDto {

  @ApiProperty({ description: 'Guest full name.', example: 'Ahmed Ali' })
  @IsString()
  @IsNotEmpty()
  @Length(2, 100)
  username!: string;

  @ApiProperty({ description: 'Guest email address.', example: 'guest@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ description: 'Phone number.', example: '+12025550123' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\+?[0-9]{7,15}$/, {
    message: 'Invalid phone number format',
  })
  phoneNumber!: string;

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

  @ApiPropertyOptional({ description: 'Passport expiry date.', example: '2030-12-31', type: String })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  passportExpiry?: Date;

  @ApiPropertyOptional({ description: 'Street address.', example: '221B Baker Street' })
  @IsOptional()
  @IsString()
  @Length(5, 255)
  address?: string;
}