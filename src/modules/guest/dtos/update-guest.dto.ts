/* eslint-disable prettier/prettier */
/* eslint-disable prettier/prettier */
import {
  IsDateString,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';

export class UpdateGuestDto {
  @IsOptional()
  @IsString()
  @Matches(/^\+?[0-9]{7,15}$/, { message: 'Invalid phone number format' })
  phoneNumber?: string;

  @IsOptional()
  @IsString()
  @Length(2, 50)
  nationality?: string;

  @IsOptional()
  @IsString()
  @Length(5, 50)
  passportNumber?: string;

  @IsOptional()
  @IsDateString()
  passportExpiry?: string;

  @IsOptional()
  @IsString()
  @Length(5, 255)
  address?: string;
}