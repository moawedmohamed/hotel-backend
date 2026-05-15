import { ApiProperty } from '@nestjs/swagger';
import { Hotel } from '../hotel.entity';

export class HotelResponseDto {
    @ApiProperty({ description: 'Hotel ID.', example: 3 })
    id!: number;

    @ApiProperty({ description: 'Hotel name.', example: 'Sunrise Resort' })
    name!: string;

    @ApiProperty({ description: 'Hotel description.', example: 'Luxury resort by the sea.', nullable: true })
    description?: string | null;

    @ApiProperty({ description: 'City name.', example: 'Hurghada' })
    city!: string;

    @ApiProperty({ description: 'Country name.', example: 'Egypt' })
    country!: string;

    @ApiProperty({ description: 'Street address.', example: 'El Corniche Road' })
    address!: string;

    @ApiProperty({ description: 'Latitude coordinate.', example: 27.2579, nullable: true })
    latitude!: number | null;

    @ApiProperty({ description: 'Longitude coordinate.', example: 33.8116, nullable: true })
    longitude!: number | null;

    @ApiProperty({ description: 'Star rating.', example: 5 })
    stars!: number;

    @ApiProperty({ description: 'User rating average.', example: 4.6 })
    rating!: number;

    @ApiProperty({ description: 'Whether hotel is active.', example: true })
    isActive!: boolean;

    @ApiProperty({
        description: 'Hotel images list.',
        type: [String],
        example: ['https://cdn.example.com/hotels/3/cover.jpg'],
        nullable: true,
    })
    images!: string[] | null;

    @ApiProperty({ description: 'Creation timestamp.', example: '2026-05-15T10:00:00.000Z' })
    createdAt!: Date;

    @ApiProperty({ description: 'Last update timestamp.', example: '2026-05-15T10:00:00.000Z' })
    updatedAt!: Date;

    static fromEntity(hotel: Hotel): HotelResponseDto {
        const dto = new HotelResponseDto();
        dto.id = hotel.id;
        dto.name = hotel.name;
        dto.description = hotel.description ?? null;
        dto.city = hotel.city;
        dto.country = hotel.country;
        dto.address = hotel.address;
        dto.latitude = hotel.latitude ?? null;
        dto.longitude = hotel.longitude ?? null;
        dto.stars = hotel.stars;
        dto.rating = hotel.rating;
        dto.isActive = hotel.isActive;
        dto.images = hotel.images ?? null;
        dto.createdAt = hotel.createdAt;
        dto.updatedAt = hotel.updatedAt;
        return dto;
    }
}
