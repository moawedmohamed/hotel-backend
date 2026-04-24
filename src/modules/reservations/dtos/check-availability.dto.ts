/* eslint-disable prettier/prettier */
import { Type } from 'class-transformer';
import { IsDate, IsInt } from 'class-validator';

export class CheckAvailabilityDto {
    @Type(() => Number) // يحول الـ string القادم من الـ URL إلى number
    @IsInt()
    roomId!: number;

    @Type(() => Date) // السحر هنا: يحول الـ ISO string تلقائياً إلى Date Object
    @IsDate()
    checkIn!: Date;

    @Type(() => Date)
    @IsDate()
    checkOut!: Date;
}