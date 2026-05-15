/* eslint-disable prettier/prettier */
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ExperienceService } from './experience.service';
import { CreateExperienceDto } from './dtos/create-experience.dto';
import { BookExperienceDto } from './dtos/book-experience.dto';
import { AuthGuard } from '../users/guard/auth.guard';
import { AuthRoleGard } from '../users/guard/auth-role.guard';
import { Roles } from '../users/decorators/user.role.decorator';
import { UserId } from '../users/decorators/userId.decorator';
import { UserEnum } from 'src/utils/enums';
import { Experience } from './experience.entity';
import { ExperienceBooking } from './experience-booking.entity';
import { ApiExcludeController } from '@nestjs/swagger';

@ApiExcludeController()
@Controller('api/experiences')
export class ExperienceController {
  constructor(private readonly experienceService: ExperienceService) {}

  /**
   * Retrieves all active experiences. Accessible by everyone.
   */
  @Get()
  public async listExperiences(): Promise<Experience[]> {
    return this.experienceService.listExperiences();
  }

  /**
   * Retrieves a specific experience by ID.
   */
  @Get(':id')
  public async getExperienceById(
    @Param('id', ParseIntPipe) experienceId: number,
  ): Promise<Experience> {
    return this.experienceService.getExperienceById(experienceId);
  }

  /**
   * Creates a new experience. Admin only.
   */
  @Post()
  @Roles(UserEnum.ADMIN)
  @UseGuards(AuthRoleGard)
  public async createExperience(
    @Body() body: CreateExperienceDto,
  ): Promise<Experience> {
    return this.experienceService.createExperience(body);
  }

  /**
   * Books an experience for the authenticated user.
   */
  @Post('book')
  @UseGuards(AuthGuard)
  public async bookExperience(
    @UserId() userId: number,
    @Body() body: BookExperienceDto,
  ): Promise<ExperienceBooking> {
    return this.experienceService.bookExperience(userId, body);
  }

  /**
   * Retrieves all bookings of the authenticated user.
   */
  @Get('my-bookings')
  @UseGuards(AuthGuard)
  public async getMyBookings(
    @UserId() userId: number,
  ): Promise<ExperienceBooking[]> {
    return this.experienceService.getMyBookings(userId);
  }

  /**
   * Cancels an experience booking.
   */
  @Post(':id/cancel')
  @UseGuards(AuthGuard)
  public async cancelBooking(
    @Param('id', ParseIntPipe) bookingId: number,
    @UserId() userId: number,
  ): Promise<ExperienceBooking> {
    return this.experienceService.cancelBooking(bookingId, userId);
  }

  /**
   * Retrieves all experiences including inactive. Admin only.
   */
  @Get('all')
  @Roles(UserEnum.ADMIN)
  @UseGuards(AuthRoleGard)
  public async getAllExperiences(): Promise<Experience[]> {
    return this.experienceService.getAllExperiences();
  }
}