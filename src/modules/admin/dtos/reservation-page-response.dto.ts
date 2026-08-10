import { ApiProperty } from '@nestjs/swagger';
import { ReservationResponseDto } from 'src/modules/reservations/dtos/reservation-response.dto';

export class ReservationPageResponseDto {
    @ApiProperty({ type: [ReservationResponseDto] })
    data!: ReservationResponseDto[];

    @ApiProperty({ description: 'Total items.', example: 120 })
    total!: number;

    @ApiProperty({ description: 'Current page.', example: 1 })
    page!: number;

    @ApiProperty({ description: 'Items per page.', example: 10 })
    limit!: number;

    @ApiProperty({ description: 'Total pages.', example: 12 })
    totalPages!: number;
}
