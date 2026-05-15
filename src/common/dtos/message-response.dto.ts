import { ApiProperty } from '@nestjs/swagger';

export class MessageResponseDto {
    @ApiProperty({
        description: 'Human-readable message describing the result.',
        example: 'Operation completed successfully.',
    })
    message!: string;
}
