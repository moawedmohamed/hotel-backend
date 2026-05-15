import { ApiProperty } from '@nestjs/swagger';

export class RevenueByMonthDto {
    @ApiProperty({ description: 'Month key.', example: '2026-05' })
    month!: string;

    @ApiProperty({ description: 'Total revenue in that month.', example: 12000.5 })
    revenue!: number;
}

export class TopBookedRoomDto {
    @ApiProperty({ description: 'Room ID.', example: 12 })
    roomId!: number;

    @ApiProperty({ description: 'Room title.', example: 'Deluxe Sea View' })
    title!: string;

    @ApiProperty({ description: 'Total bookings count.', example: 42 })
    totalBookings!: number;
}

export class ReservationsByStatusDto {
    @ApiProperty({ description: 'Status label.', example: 'confirmed' })
    status!: string;

    @ApiProperty({ description: 'Count.', example: 120 })
    count!: number;
}

export class ReportsResponseDto {
    @ApiProperty({ type: [RevenueByMonthDto] })
    revenueByMonth!: RevenueByMonthDto[];

    @ApiProperty({ type: [TopBookedRoomDto] })
    topBookedRooms!: TopBookedRoomDto[];

    @ApiProperty({ type: [ReservationsByStatusDto] })
    reservationsByStatus!: ReservationsByStatusDto[];
}
