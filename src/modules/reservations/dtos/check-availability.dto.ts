/* eslint-disable prettier/prettier */
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsInt } from 'class-validator';

export class CheckAvailabilityDto {
    @ApiProperty({ description: 'Room ID to check availability for.', example: 12 })
    @Type(() => Number) // يحول الـ string القادم من الـ URL إلى number
    @IsInt()
    roomId!: number;

    @ApiProperty({ description: 'Check-in date (ISO 8601).', example: '2026-06-01', type: String })
    @Type(() => Date) // السحر هنا: يحول الـ ISO string تلقائياً إلى Date Object
    @IsDate()
    checkIn!: Date;

    @ApiProperty({ description: 'Check-out date (ISO 8601).', example: '2026-06-05', type: String })
    @Type(() => Date)
    @IsDate()
    checkOut!: Date;
}