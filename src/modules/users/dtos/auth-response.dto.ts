import { ApiProperty } from '@nestjs/swagger';
import { UserResponseDto } from './user-response.dto';

export class AuthResponseDto {
    @ApiProperty({ type: UserResponseDto })
    user!: UserResponseDto;

    @ApiProperty({
        description: 'JWT access token.',
        example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.example',
    })
    accessToken!: string;

    @ApiProperty({
        description: 'Refresh token used to obtain a new access token.',
        example: '4b0a90c7f9d54669b4b0b20d9ef6e2f7',
    })
    refreshToken!: string;
}
