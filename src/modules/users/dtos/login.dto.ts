/* eslint-disable prettier/prettier */
// login.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Length,
  MinLength,
} from 'class-validator';

export class LoginDto {
  @ApiProperty({ description: 'User email.', example: 'sara@example.com' })
  @IsEmail()
  @IsNotEmpty()
  @Length(5, 150)
  email!: string;

  @ApiProperty({ description: 'User password.', example: 'P@ssw0rd123' })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password!: string;
}