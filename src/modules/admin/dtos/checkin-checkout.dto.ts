/* eslint-disable prettier/prettier */
import { IsEnum, IsNotEmpty } from 'class-validator';
import { Reservation, ReservationStatus } from 'src/modules/reservations/reservation.entity';
export class CheckInOutDto {
  @IsEnum(ReservationStatus)
  @IsNotEmpty()
  status!: ReservationStatus;
}