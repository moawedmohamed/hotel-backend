/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './review.entity';
import { CreateReviewDto } from './dtos/create-review.dto';
import { UpdateReviewDto } from './dtos/update-review.dto';

@Injectable()
export class ReviewService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepo: Repository<Review>,
  ) { }

  public async create(body: CreateReviewDto): Promise<Review> {
    const existing = await this.reviewRepo.findOne({
      where: { reservationId: body.reservationId },
    });

    if (existing) {
      throw new BadRequestException('Review already exists for this reservation');
    }
    const review = this.reviewRepo.create({
      rating: body.rating,
      comment: body.comment,
      hotelId: body.hotelId,
      reservationId: body.reservationId,

    });
    return this.reviewRepo.save(review);
  }

  public async findAll(): Promise<Review[]> {
    return this.reviewRepo.find({
      relations: ['reservation', 'hotel'],
      order: { createdAt: 'DESC' },
    });
  }

  public async findOne(id: number): Promise<Review> {
    const review = await this.reviewRepo.findOne({
      where: { id },
      relations: ['reservation'],
    });
    if (!review) throw new NotFoundException('Review not found');
    return review;
  }

  public async update(id: number, body: UpdateReviewDto): Promise<Review> {
    const review = await this.findOne(id);
    const updateData = Object.fromEntries(
      Object.entries(body).filter(([_, value]) => value !== undefined && value !== null)
    );
    Object.assign(review, updateData);
    return this.reviewRepo.save(review);
  }

  public async remove(id: number): Promise<{ message: string }> {
    const review = await this.findOne(id);
    await this.reviewRepo.remove(review);
    return { message: 'Review deleted successfully' };
  }
}
