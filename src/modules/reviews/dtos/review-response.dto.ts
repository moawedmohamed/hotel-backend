import { ApiProperty } from '@nestjs/swagger';
import { Review } from '../review.entity';

export class ReviewResponseDto {
    @ApiProperty({ description: 'Review ID.', example: 15 })
    id!: number;

    @ApiProperty({ description: 'Rating 1-5.', example: 5 })
    rating!: number;

    @ApiProperty({ description: 'Review comment.', example: 'Great stay and friendly staff.' })
    comment!: string;

    @ApiProperty({ description: 'Hotel ID for the review.', example: 3 })
    hotelId!: number;

    @ApiProperty({ description: 'Reservation ID tied to the review.', example: 120 })
    reservationId!: number;

    @ApiProperty({ description: 'Creation timestamp.', example: '2026-05-15T10:00:00.000Z' })
    createdAt!: Date;

    @ApiProperty({ description: 'Last update timestamp.', example: '2026-05-15T10:00:00.000Z' })
    updatedAt!: Date;

    static fromEntity(review: Review): ReviewResponseDto {
        const dto = new ReviewResponseDto();
        dto.id = review.id;
        dto.rating = review.rating;
        dto.comment = review.comment;
        dto.hotelId = review.hotelId;
        dto.reservationId = review.reservationId;
        dto.createdAt = review.createdAt;
        dto.updatedAt = review.updatedAt;
        return dto;
    }
}
