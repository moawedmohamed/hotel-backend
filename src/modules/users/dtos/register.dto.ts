/* eslint-disable prettier/prettier */
// register.dto.ts
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Length,
  MinLength,
  Matches,
} from 'class-validator';

export class RegisterDto {
  @IsString()
  @IsNotEmpty()
  @Length(2, 150)
  fullname!: string;

  @IsEmail()
  @IsNotEmpty()
  @Length(5, 150)
  email!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message: 'Password too weak',
  })
  password!: string;

  // @IsString()
  // @IsNotEmpty()
  // @Matches(/^\+?[0-9]{7,15}$/, {
  //   message: 'Invalid phone number format',
  // })
  // phoneNumber!: string;        // ← was number, now string

  // @IsOptional()
  // @IsString()                  // ← was IsNumber, passport is alphanumeric e.g. "A12345678"
  // passportNumber?: string;

  // @IsOptional()
  // @IsDateString()              // ← was IsDate, use IsDateString for HTTP input "2028-05-01"
  // passportExpiry?: string;     // renamed from passportDate, clearer

  // @IsOptional()
  // @IsString()                  // ← was IsNumber, security codes can have leading zeros
  // passportSecurity?: string;
}