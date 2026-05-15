import { ApiProperty } from '@nestjs/swagger';
import { RoomGroupMetaDto, RoomGroupedPaginatedResponseDto } from './room-grouped-paginated-response.dto';
import { RoomResponseDto } from './room-response.dto';

export class RoomGroupResponseDto {
    @ApiProperty({ description: 'Room type grouping key.', example: 'double' })
    type!: string;

    @ApiProperty({ description: 'Number of rooms in this group.', example: 4 })
    count!: number;

    @ApiProperty({ type: [RoomResponseDto] })
    rooms!: RoomResponseDto[];

    static fromGroup(group: { type: string; count: number; rooms: RoomResponseDto[] }): RoomGroupResponseDto {
        const dto = new RoomGroupResponseDto();
        dto.type = group.type;
        dto.count = group.count;
        dto.rooms = group.rooms;
        return dto;
    }
}
