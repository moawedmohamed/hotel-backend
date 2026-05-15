import { ApiProperty } from '@nestjs/swagger';

export class SimpleStatusResponseDto {
    @ApiProperty({ description: 'Status of the operation.', example: 'ok' })
    status!: string;
}
