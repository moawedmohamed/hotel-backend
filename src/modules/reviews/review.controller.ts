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
import { Review } from './review.entity';
import { AuthGuard } from '../users/guard/auth.guard';
import { AuthRoleGard } from '../users/guard/auth-role.guard';
import { Roles } from '../users/decorators/user.role.decorator';
import { UserEnum } from 'src/utils/enums';

@Controller('api/reviews')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) { }

  @Post()
  @UseGuards(AuthGuard)
  public async create(@Body() body: CreateReviewDto): Promise<Review> {
    return this.reviewService.create(body);
  }

  @Get()
  public async findAll(): Promise<Review[]> {
    return this.reviewService.findAll();
  }

  @Get(':id')
  public async findOne(@Param('id', ParseIntPipe) id: number): Promise<Review> {
    return this.reviewService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  public async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateReviewDto,
  ): Promise<Review> {
    return this.reviewService.update(id, body);
  }

  @Delete(':id')
  @Roles(UserEnum.ADMIN, UserEnum.USER)
  @UseGuards(AuthRoleGard)
  public async remove(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ message: string }> {
    return this.reviewService.remove(id);
  }
}
