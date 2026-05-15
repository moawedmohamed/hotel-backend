import { ApiProperty } from '@nestjs/swagger';
import { ExperienceBooking, ExperienceBookingStatus } from '../experience-booking.entity';
import { ExperienceResponseDto } from './experience-response.dto';

export class ExperienceBookingResponseDto {
    @ApiProperty({ description: 'Booking ID.', example: 44 })
    id!: number;

    @ApiProperty({ description: 'Booking date.', example: '2026-06-01' })
    bookingDate!: Date;

    @ApiProperty({ description: 'Number of persons.', example: 2 })
    numberOfPersons!: number;

    @ApiProperty({ description: 'Total price for booking.', example: 151.0 })
    totalPrice!: number;

    @ApiProperty({ description: 'Booking status.', enum: ExperienceBookingStatus, example: ExperienceBookingStatus.CONFIRMED })
    status!: ExperienceBookingStatus;

    @ApiProperty({ description: 'Optional notes.', example: 'Vegetarian dinner option.', nullable: true })
    notes!: string | null;

    @ApiProperty({ description: 'Cancellation timestamp.', example: '2026-05-15T10:00:00.000Z', nullable: true })
    cancelledAt!: Date | null;

    @ApiProperty({ description: 'User ID who booked.', example: 5 })
    userId!: number;

    @ApiProperty({ description: 'Experience ID.', example: 21 })
    experienceId!: number;

    @ApiProperty({ description: 'Experience details.', type: ExperienceResponseDto, nullable: true })
    experience?: ExperienceResponseDto;

    @ApiProperty({ description: 'Creation timestamp.', example: '2026-05-15T10:00:00.000Z' })
    createdAt!: Date;

    @ApiProperty({ description: 'Last update timestamp.', example: '2026-05-15T10:00:00.000Z' })
    updatedAt!: Date;

    static fromEntity(booking: ExperienceBooking): ExperienceBookingResponseDto {
        const dto = new ExperienceBookingResponseDto();
        dto.id = booking.id;
        dto.bookingDate = booking.bookingDate;
        dto.numberOfPersons = booking.numberOfPersons;
        dto.totalPrice = Number(booking.totalPrice);
        dto.status = booking.status;
        dto.notes = booking.notes ?? null;
        dto.cancelledAt = booking.cancelledAt ?? null;
        dto.userId = booking.userId;
        dto.experienceId = booking.experienceId;
        dto.experience = booking.experience
            ? ExperienceResponseDto.fromEntity(booking.experience)
            : undefined;
        dto.createdAt = booking.createdAt;
        dto.updatedAt = booking.updatedAt;
        return dto;
    }
}
