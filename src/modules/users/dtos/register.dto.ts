/* eslint-disable prettier/prettier */
// register.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Length,
  MinLength,
  Matches,
} from 'class-validator';

/**
 * Data Transfer Object for user registration.
 * @property fullname - User's full name (2-150 characters)
 * @property email - User's unique email address (5-150 characters)
 * @property password - User's password (min 8 chars, must contain uppercase, lowercase, and number/special char)
 */
export class RegisterDto {
  @ApiProperty({ description: 'Display name for the user.', example: 'Sara Johnson' })
  @IsString()
  @IsNotEmpty()
  @Length(2, 150)
  username!: string;

  @ApiProperty({ description: 'User email address.', example: 'sara@example.com' })
  @IsEmail()
  @IsNotEmpty()
  @Length(5, 150)
  email!: string;

  @ApiProperty({ description: 'Strong password.', example: 'P@ssw0rd123' })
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
