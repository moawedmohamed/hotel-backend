import { ApiProperty } from '@nestjs/swagger';
import { Reservation } from '../reservation.entity';
import { ReservationStatus } from 'src/utils/enums';
import { RoomResponseDto } from 'src/modules/rooms/dtos/room-response.dto';
import { GuestResponseDto } from 'src/modules/guest/dtos/guest-response.dto';
import { UserResponseDto } from 'src/modules/users/dtos/user-response.dto';

export class ReservationResponseDto {
    @ApiProperty({ description: 'Reservation ID.', example: 120 })
    id!: number;

    @ApiProperty({ description: 'Check-in date.', example: '2026-06-01' })
    checkIn!: Date;

    @ApiProperty({ description: 'Check-out date.', example: '2026-06-05' })
    checkOut!: Date;

    @ApiProperty({ description: 'Number of nights.', example: 4 })
    numberOfNights!: number;

    @ApiProperty({ description: 'Total price for the stay.', example: 799.96 })
    totalPrice!: number;

    @ApiProperty({ description: 'Reservation status.', enum: ReservationStatus, example: ReservationStatus.CONFIRMED })
    status!: ReservationStatus;

    @ApiProperty({ description: 'Optional notes.', example: 'Late check-in', nullable: true })
    notes!: string | null;

    @ApiProperty({ description: 'Cancellation timestamp.', example: '2026-05-15T10:00:00.000Z', nullable: true })
    cancelledAt!: Date | null;

    @ApiProperty({ description: 'Guest ID for the reservation.', example: 8 })
    guestId!: number;

    @ApiProperty({ description: 'Room ID for the reservation.', example: 12 })
    roomId!: number;

    @ApiProperty({ description: 'Room details.', type: RoomResponseDto, nullable: true })
    room?: RoomResponseDto;

    @ApiProperty({ description: 'Guest details.', type: GuestResponseDto, nullable: true })
    guest?: GuestResponseDto;

    @ApiProperty({ description: 'User details if linked.', type: UserResponseDto, nullable: true })
    user?: UserResponseDto;

    @ApiProperty({ description: 'Creation timestamp.', example: '2026-05-15T10:00:00.000Z' })
    createdAt!: Date;

    @ApiProperty({ description: 'Last update timestamp.', example: '2026-05-15T10:00:00.000Z' })
    updatedAt!: Date;

    static fromEntity(reservation: Reservation): ReservationResponseDto {
        const dto = new ReservationResponseDto();
        dto.id = reservation.id;
        dto.checkIn = reservation.checkIn;
        dto.checkOut = reservation.checkOut;
        dto.numberOfNights = reservation.numberOfNights;
        dto.totalPrice = Number(reservation.totalPrice);
        dto.status = reservation.status;
        dto.notes = reservation.notes ?? null;
        dto.cancelledAt = reservation.cancelledAt ?? null;
        dto.guestId = reservation.guestId;
        dto.roomId = reservation.roomId;
        dto.room = reservation.room ? RoomResponseDto.fromEntity(reservation.room) : undefined;
        dto.guest = reservation.guest ? GuestResponseDto.fromEntity(reservation.guest) : undefined;
        dto.user = reservation.user ? UserResponseDto.fromEntity(reservation.user) : undefined;
        dto.createdAt = reservation.createdAt;
        dto.updatedAt = reservation.updatedAt;
        return dto;
    }
}
