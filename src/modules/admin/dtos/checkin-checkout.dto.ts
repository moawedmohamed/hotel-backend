/* eslint-disable prettier/prettier */
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { ReservationStatus } from 'src/utils/enums';
export class CheckInOutDto {
  @ApiProperty({
    description: 'Reservation status to set.',
    enum: ReservationStatus,
    example: ReservationStatus.CONFIRMED,
  })
  @IsEnum(ReservationStatus)
  @IsNotEmpty()
  status!: ReservationStatus;
}