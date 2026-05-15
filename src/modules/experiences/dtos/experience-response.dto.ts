import { ApiProperty } from '@nestjs/swagger';
import { Experience } from '../experience.entity';

export class ExperienceResponseDto {
    @ApiProperty({ description: 'Experience ID.', example: 21 })
    id!: number;

    @ApiProperty({ description: 'Experience title.', example: 'Desert Safari' })
    title!: string;

    @ApiProperty({ description: 'Description.', example: 'Sunset dune ride with dinner.', nullable: true })
    description!: string | null;

    @ApiProperty({ description: 'Price per person.', example: 75.5 })
    price!: number;

    @ApiProperty({ description: 'Duration in minutes.', example: 180 })
    durationMinutes!: number;

    @ApiProperty({ description: 'Max capacity.', example: 10 })
    maxCapacity!: number;

    @ApiProperty({ description: 'Whether experience is active.', example: true })
    isActive!: boolean;

    @ApiProperty({
        description: 'Images list.',
        type: [String],
        example: ['https://cdn.example.com/experiences/21/cover.jpg'],
        nullable: true,
    })
    images!: string[] | null;

    @ApiProperty({ description: 'Hotel ID.', example: 3 })
    hotelId!: number;

    @ApiProperty({ description: 'Creation timestamp.', example: '2026-05-15T10:00:00.000Z' })
    createdAt!: Date;

    @ApiProperty({ description: 'Last update timestamp.', example: '2026-05-15T10:00:00.000Z' })
    updatedAt!: Date;

    static fromEntity(experience: Experience): ExperienceResponseDto {
        const dto = new ExperienceResponseDto();
        dto.id = experience.id;
        dto.title = experience.title;
        dto.description = experience.description ?? null;
        dto.price = Number(experience.price);
        dto.durationMinutes = experience.durationMinutes;
        dto.maxCapacity = experience.maxCapacity;
        dto.isActive = experience.isActive;
        dto.images = experience.images ?? null;
        dto.hotelId = experience.hotelId;
        dto.createdAt = experience.createdAt;
        dto.updatedAt = experience.updatedAt;
        return dto;
    }
}
