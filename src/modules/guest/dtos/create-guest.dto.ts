/* eslint-disable prettier/prettier */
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

  @IsString()
  @IsNotEmpty()
  @Length(2, 100)
  username!: string;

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
  @Type(() => Date)
  @IsDate()
  passportExpiry?: Date;

  @IsOptional()
  @IsString()
  @Length(5, 255)
  address?: string;
}