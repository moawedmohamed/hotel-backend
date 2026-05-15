import { ApiProperty } from '@nestjs/swagger';
import { UserEnum } from 'src/utils/enums';
import { User } from '../users.entity';

export class UserResponseDto {
    @ApiProperty({ description: 'User ID.', example: 5 })
    id!: number;

    @ApiProperty({ description: 'Display name.', example: 'Sara Johnson', nullable: true })
    username!: string | null;

    @ApiProperty({ description: 'Email address.', example: 'sara@example.com' })
    email!: string;

    @ApiProperty({ description: 'Role for the user.', enum: UserEnum, example: UserEnum.USER })
    userType!: UserEnum;

    @ApiProperty({ description: 'Whether the account is verified.', example: true })
    isAccountVerified!: boolean;

    @ApiProperty({
        description: 'Profile image URL.',
        example: 'https://cdn.example.com/users/5/avatar.png',
        nullable: true,
    })
    profileImage!: string | null;

    @ApiProperty({ description: 'Account creation time.', example: '2026-05-15T10:00:00.000Z' })
    createdAt!: Date;

    @ApiProperty({ description: 'Last update time.', example: '2026-05-15T10:00:00.000Z' })
    updatedAt!: Date;

    static fromEntity(user: User): UserResponseDto {
        const dto = new UserResponseDto();
        dto.id = user.id;
        dto.username = user.username ?? null;
        dto.email = user.email;
        dto.userType = user.userType as UserEnum;
        dto.isAccountVerified = user.isAccountVerified;
        dto.profileImage = user.profileImage ?? null;
        dto.createdAt = user.createdAt;
        dto.updatedAt = user.updatedAt;
        return dto;
    }
}
