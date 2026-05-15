/* eslint-disable prettier/prettier */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateReviewDto {
  @ApiProperty({ description: 'Rating from 1 to 5.', example: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @ApiPropertyOptional({ description: 'Review comment.', example: 'Great stay and friendly staff.' })
  @IsOptional()
  @IsString()
  comment!: string;

  @ApiProperty({ description: 'Reservation ID tied to the review.', example: 120 })
  @IsInt()
  @IsNotEmpty()
  reservationId!: number;

  @ApiProperty({ description: 'Hotel ID for the review.', example: 3 })
  @IsInt()
  @IsNotEmpty()
  hotelId!: number;
}
