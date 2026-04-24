/* eslint-disable prettier/prettier */
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Experience } from './experience.entity';
import { ExperienceBooking, ExperienceBookingStatus } from './experience-booking.entity';
import { CreateExperienceDto } from './dtos/create-experience.dto';
import { BookExperienceDto } from './dtos/book-experience.dto';

@Injectable()
export class ExperienceService {
  constructor(
    @InjectRepository(Experience)
    private readonly experienceRepo: Repository<Experience>,
    @InjectRepository(ExperienceBooking)
    private readonly bookingRepo: Repository<ExperienceBooking>,
  ) {}

  /**
   * Creates a new experience. Accessible by admin only.
   * @param body - Experience details.
   * @returns The created experience.
   */
  public async createExperience(body: CreateExperienceDto): Promise<Experience> {
    const experience = this.experienceRepo.create(body);
    return this.experienceRepo.save(experience);
  }

  /**
   * Retrieves all active experiences.
   * @returns Array of experiences.
   */
  public async listExperiences(): Promise<Experience[]> {
    return this.experienceRepo.find({
      where: { isActive: true },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Retrieves a specific experience by ID.
   * @param experienceId - The ID of the experience.
   * @returns The experience.
   * @throws NotFoundException if not found.
   */
  public async getExperienceById(experienceId: number): Promise<Experience> {
    const experience = await this.experienceRepo.findOne({
      where: { id: experienceId },
    });
    if (!experience) throw new NotFoundException('Experience not found');
    return experience;
  }

  /**
   * Books an experience for the authenticated user.
   * Calculates total price based on number of persons.
   * @param userId - The ID of the authenticated user.
   * @param body - Booking details.
   * @returns The created booking.
   * @throws NotFoundException if experience not found.
   * @throws BadRequestException if experience is not active.
   */
  public async bookExperience(
    userId: number,
    body: BookExperienceDto,
  ): Promise<ExperienceBooking> {
    const experience = await this.experienceRepo.findOne({
      where: { id: body.experienceId },
    });
    if (!experience) throw new NotFoundException('Experience not found');
    if (!experience.isActive)
      throw new BadRequestException('Experience is not available');

    const numberOfPersons = body.numberOfPersons ?? 1;
    const totalPrice = numberOfPersons * parseFloat(experience.price as unknown as string);

    const booking = this.bookingRepo.create({
      userId,
      experienceId: body.experienceId,
      bookingDate: new Date(body.bookingDate),
      numberOfPersons,
      totalPrice,
      notes: body.notes ?? null,
    });

    return this.bookingRepo.save(booking);
  }

  /**
   * Retrieves all bookings of the authenticated user.
   * @param userId - The ID of the authenticated user.
   * @returns Array of bookings with experience details.
   */
  public async getMyBookings(userId: number): Promise<ExperienceBooking[]> {
    return this.bookingRepo.find({
      where: { userId },
      relations: ['experience'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Cancels an experience booking.
   * @param bookingId - The ID of the booking.
   * @param userId - The ID of the authenticated user.
   * @returns The updated booking.
   * @throws NotFoundException if booking not found.
   * @throws BadRequestException if already cancelled or user is not the owner.
   */
  public async cancelBooking(
    bookingId: number,
    userId: number,
  ): Promise<ExperienceBooking> {
    const booking = await this.bookingRepo.findOne({
      where: { id: bookingId },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.userId !== userId)
      throw new BadRequestException('You are not authorized to cancel this booking');
    if (booking.status === ExperienceBookingStatus.CANCELLED)
      throw new BadRequestException('Booking is already cancelled');

    booking.status = ExperienceBookingStatus.CANCELLED;
    booking.cancelledAt = new Date();
    return this.bookingRepo.save(booking);
  }

  /**
   * Retrieves all experiences including inactive ones. Admin only.
   * @returns Array of all experiences.
   */
  public async getAllExperiences(): Promise<Experience[]> {
    return this.experienceRepo.find({ order: { createdAt: 'DESC' } });
  }
}