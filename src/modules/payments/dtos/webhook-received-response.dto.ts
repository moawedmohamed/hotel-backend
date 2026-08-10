import { ApiProperty } from '@nestjs/swagger';

export class WebhookReceivedResponseDto {
    @ApiProperty({ description: 'Whether the webhook was received.', example: true })
    received!: boolean;
}
