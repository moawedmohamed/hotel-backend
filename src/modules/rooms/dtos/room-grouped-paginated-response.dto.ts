/* eslint-disable prettier/prettier */
import { ApiProperty } from '@nestjs/swagger';
import { RoomGroupResponseDto } from './room-group-response.dto';

export class RoomGroupMetaDto {
    @ApiProperty({ description: 'Total number of rooms.', example: 125 })
    totalItem!: number;

    @ApiProperty({ description: 'Number of rooms in current page.', example: 10 })
    itemCount!: number;

    @ApiProperty({ description: 'Number of grouped buckets.', example: 3 })
    groupedCount?: number;

    @ApiProperty({ description: 'Items per page.', example: 10 })
    itemsPerPage!: number;

    @ApiProperty({ description: 'Total pages.', example: 13 })
    totalPages!: number;

    @ApiProperty({ description: 'Current page.', example: 1 })
    currentPage!: number;
}

export class RoomGroupedPaginatedResponseDto {
    @ApiProperty({ type: [RoomGroupResponseDto] })
    data!: RoomGroupResponseDto[];

    @ApiProperty({ type: RoomGroupMetaDto })
    meta!: RoomGroupMetaDto;
}
