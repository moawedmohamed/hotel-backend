/* eslint-disable prettier/prettier */
import {
  IsDateString,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';

export class CreateGuestDto {

  @IsString()
  @IsNotEmpty()
  @Length(2, 100)
  fullName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^\+?[0-9]{7,15}$/, {
    message: 'Invalid phone number format',
  })
  phoneNumber!: string;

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