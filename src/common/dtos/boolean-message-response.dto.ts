import { ApiProperty } from '@nestjs/swagger';

export class AvailabilityResponseDto {
    @ApiProperty({
        description: 'Whether the room is available for the requested dates.',
        example: true,
    })
    available!: boolean;

    @ApiProperty({
        description: 'Availability message to display to users.',
        example: 'Room is available',
    })
    message!: string;
}
