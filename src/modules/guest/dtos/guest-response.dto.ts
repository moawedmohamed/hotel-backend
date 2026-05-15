import { ApiProperty } from '@nestjs/swagger';
import { Guest } from '../guest.entity';

export class GuestResponseDto {
    @ApiProperty({ description: 'Guest ID.', example: 8 })
    id!: number;

    @ApiProperty({ description: 'Guest full name.', example: 'Ahmed Ali' })
    username!: string;

    @ApiProperty({ description: 'Guest email.', example: 'guest@example.com' })
    email!: string;

    @ApiProperty({ description: 'Phone number.', example: '+12025550123', nullable: true })
    phoneNumber!: string | null;

    @ApiProperty({ description: 'Nationality.', example: 'Egyptian', nullable: true })
    nationality!: string | null;

    @ApiProperty({ description: 'Passport number.', example: 'A12345678', nullable: true })
    passportNumber!: string | null;

    @ApiProperty({ description: 'Passport expiry date.', example: '2030-12-31', nullable: true })
    passportExpiry!: Date | null;

    @ApiProperty({ description: 'Street address.', example: '221B Baker Street', nullable: true })
    address!: string | null;

    @ApiProperty({ description: 'Related user ID if linked.', example: 5, nullable: true })
    userId!: number | null;

    @ApiProperty({ description: 'Profile creation time.', example: '2026-05-15T10:00:00.000Z' })
    createdAt!: Date;

    @ApiProperty({ description: 'Profile update time.', example: '2026-05-15T10:00:00.000Z' })
    updatedAt!: Date;

    static fromEntity(guest: Guest): GuestResponseDto {
        const dto = new GuestResponseDto();
        dto.id = guest.id;
        dto.username = guest.username;
        dto.email = guest.email;
        dto.phoneNumber = guest.phoneNumber ?? null;
        dto.nationality = guest.nationality ?? null;
        dto.passportNumber = guest.passportNumber ?? null;
        dto.passportExpiry = guest.passportExpiry ?? null;
        dto.address = guest.address ?? null;
        dto.userId = guest.userId ?? null;
        dto.createdAt = guest.createdAt;
        dto.updatedAt = guest.updatedAt;
        return dto;
    }
}
