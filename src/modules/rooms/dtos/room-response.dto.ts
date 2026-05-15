import { ApiProperty } from '@nestjs/swagger';
import { RoomType } from 'src/utils/enums';
import { Room } from '../rooms.entity';

export class RoomResponseDto {
    @ApiProperty({ description: 'Room ID.', example: 12 })
    id!: number;

    @ApiProperty({ description: 'Room title.', example: 'Deluxe Sea View' })
    title!: string;

    @ApiProperty({
        description: 'Room description.',
        example: 'Spacious room with balcony and sea view.',
        nullable: true,
    })
    description?: string | null;

    @ApiProperty({ description: 'Nightly price.', example: 199.99, type: Number })
    price!: number;

    @ApiProperty({ description: 'Max capacity.', example: 2 })
    capacity!: number;

    @ApiProperty({ description: 'Room number in the hotel.', example: 405 })
    roomNumber!: number;

    @ApiProperty({ description: 'Availability status.', example: true })
    isAvailable!: boolean;

    @ApiProperty({
        description: 'Images URLs for the room.',
        example: ['https://cdn.example.com/rooms/405-1.jpg'],
        type: [String],
        nullable: true,
    })
    images!: string[] | null;

    @ApiProperty({
        description: 'Room type.',
        enum: RoomType,
        example: RoomType.DOUBLE,
    })
    type!: RoomType;

    @ApiProperty({ description: 'Hotel ID that owns the room.', example: 3 })
    hotelId!: number;

    @ApiProperty({
        description: 'Amenities list.',
        example: ['wifi', 'air_conditioning'],
        type: [String],
        nullable: true,
    })
    amenities!: string[] | null;

    @ApiProperty({ description: 'Creation timestamp.', example: '2026-05-15T10:00:00.000Z' })
    createdAt!: Date;

    @ApiProperty({ description: 'Last update timestamp.', example: '2026-05-15T10:00:00.000Z' })
    updatedAt!: Date;

    static fromEntity(room: Room): RoomResponseDto {
        const dto = new RoomResponseDto();
        dto.id = room.id;
        dto.title = room.title;
        dto.description = room.description ?? null;
        dto.price = room.price;
        dto.capacity = room.capacity;
        dto.roomNumber = room.roomNumber;
        dto.isAvailable = room.isAvailable;
        dto.images = room.images ?? null;
        dto.type = room.type;
        dto.hotelId = room.hotelId;
        dto.amenities = room.amenities ?? null;
        dto.createdAt = room.createdAt;
        dto.updatedAt = room.updatedAt;
        return dto;
    }
}
