/* eslint-disable prettier/prettier */
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ReviewService } from './review.service';
import { CreateReviewDto } from './dtos/create-review.dto';
import { UpdateReviewDto } from './dtos/update-review.dto';
import { AuthGuard } from '../users/guard/auth.guard';
import { AuthRoleGard } from '../users/guard/auth-role.guard';
import { Roles } from '../users/decorators/user.role.decorator';
import { UserEnum } from 'src/utils/enums';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ReviewResponseDto } from './dtos/review-response.dto';
import { MessageResponseDto } from 'src/common/dtos/message-response.dto';

@ApiTags('Reviews')
@Controller('api/reviews')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) { }

  @Post()
  @ApiOperation({ summary: 'Create review', description: 'Creates a new review for a hotel reservation.' })
  @ApiCreatedResponse({ description: 'Review created.', type: ReviewResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid input.' })
  public async create(@Body() body: CreateReviewDto): Promise<ReviewResponseDto> {
    const review = await this.reviewService.create(body);
    return ReviewResponseDto.fromEntity(review);
  }

  @Get()
  @ApiOperation({ summary: 'List reviews', description: 'Returns all reviews.' })
  @ApiOkResponse({ description: 'Reviews retrieved.', type: [ReviewResponseDto] })
  public async findAll(): Promise<ReviewResponseDto[]> {
    const reviews = await this.reviewService.findAll();
    return reviews.map((r) => ReviewResponseDto.fromEntity(r));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get review by ID', description: 'Returns a specific review by ID.' })
  @ApiParam({ name: 'id', type: Number, description: 'Review ID.' })
  @ApiOkResponse({ description: 'Review retrieved.', type: ReviewResponseDto })
  @ApiNotFoundResponse({ description: 'Review not found.' })
  public async findOne(@Param('id', ParseIntPipe) id: number): Promise<ReviewResponseDto> {
    const review = await this.reviewService.findOne(id);
    return ReviewResponseDto.fromEntity(review);
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Update review', description: 'Updates a review. Requires authentication.' })
  @ApiParam({ name: 'id', type: Number, description: 'Review ID.' })
  @ApiBearerAuth()
  @ApiOkResponse({ description: 'Review updated.', type: ReviewResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid input.' })
  @ApiNotFoundResponse({ description: 'Review not found.' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateReviewDto,
  ): Promise<ReviewResponseDto> {
    const review = await this.reviewService.update(id, body);
    return ReviewResponseDto.fromEntity(review);
  }

  @Delete(':id')
  @Roles(UserEnum.ADMIN, UserEnum.USER)
  @UseGuards(AuthRoleGard)
  @ApiOperation({ summary: 'Delete review', description: 'Deletes a review. Admin or review owner only.' })
  @ApiParam({ name: 'id', type: Number, description: 'Review ID.' })
  @ApiBearerAuth()
  @ApiOkResponse({ description: 'Review deleted.', type: MessageResponseDto })
  @ApiNotFoundResponse({ description: 'Review not found.' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async remove(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ message: string }> {
    return this.reviewService.remove(id);
  }
}
