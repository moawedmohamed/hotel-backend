/* eslint-disable prettier/prettier */
import { IsDate, IsEmail, IsNotEmpty, IsNumber, IsOptional, IsString, Length, MinLength } from "class-validator";

export class RegisterDto {
    @IsString()
    @Length(2, 150)
    fullname!: string;


    @IsString()
    @IsNotEmpty()
    @MinLength(6)
    password!: string;

    @IsEmail()
    @Length(2, 150)
    @IsNotEmpty()
    email!: string;
    @IsString()
    @IsNotEmpty()
    @Length(11, 11)
    phoneNumber!: number;
    @IsOptional()
    @IsNumber()
    passportNumber?: number;

    @IsOptional()
    @IsDate()
    passportDate?: Date;

    @IsOptional()
    @IsNumber()
    passportSecurity?: number;

}