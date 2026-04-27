/* eslint-disable prettier/prettier */
import { IsEnum, IsNotEmpty } from 'class-validator';
import { ReservationStatus } from 'src/utils/enums';
export class CheckInOutDto {
  @IsEnum(ReservationStatus)
  @IsNotEmpty()
  status!: ReservationStatus;
}