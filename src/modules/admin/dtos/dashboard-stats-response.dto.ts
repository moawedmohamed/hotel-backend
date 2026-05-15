import { ApiProperty } from '@nestjs/swagger';

export class DashboardStatsResponseDto {
    @ApiProperty({ description: 'Total users count.', example: 1500 })
    totalUsers!: number;

    @ApiProperty({ description: 'Total hotels count.', example: 42 })
    totalHotels!: number;

    @ApiProperty({ description: 'Total rooms count.', example: 800 })
    totalRooms!: number;

    @ApiProperty({ description: 'Available rooms count.', example: 240 })
    availableRooms!: number;

    @ApiProperty({ description: 'Occupancy rate.', example: '70.0%' })
    occupancyRate!: string;

    @ApiProperty({ description: 'Total reservations count.', example: 3200 })
    totalReservations!: number;

    @ApiProperty({ description: 'Pending reservations count.', example: 80 })
    pendingReservations!: number;

    @ApiProperty({ description: 'Confirmed reservations count.', example: 2800 })
    confirmedReservations!: number;

    @ApiProperty({ description: 'Cancelled reservations count.', example: 320 })
    cancelledReservations!: number;

    @ApiProperty({ description: 'Total revenue.', example: 125000.5 })
    totalRevenue!: number;

    @ApiProperty({ description: 'Monthly revenue.', example: 18000.75 })
    monthlyRevenue!: number;
}
