import { ApiProperty } from '@nestjs/swagger';

export class AccessTokenResponseDto {
    @ApiProperty({
        description: 'JWT access token for API authentication.',
        example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwidXNlclR5cGUiOiJhZG1pbiIsImlhdCI6MTY5MDAwMDAwMCwiZXhwIjoxNjkwMDg2NDAwfQ.example',
    })
    accessToken!: string;
}
