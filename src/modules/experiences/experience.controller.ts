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
import { ExperienceResponseDto } from './dtos/experience-response.dto';
import { ExperienceBookingResponseDto } from './dtos/experience-booking-response.dto';

@ApiTags('Experiences')
@Controller('api/experiences')
export class ExperienceController {
  constructor(private readonly experienceService: ExperienceService) {}

  @Get()
  @ApiOperation({ summary: 'List active experiences', description: 'Returns all active experiences. Public endpoint.' })
  @ApiOkResponse({ description: 'Experiences retrieved.', type: [ExperienceResponseDto] })
  public async listExperiences(): Promise<Experience[]> {
    return this.experienceService.listExperiences();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get experience by ID', description: 'Returns a specific experience by ID.' })
  @ApiParam({ name: 'id', type: Number, description: 'Experience ID.' })
  @ApiOkResponse({ description: 'Experience retrieved.', type: ExperienceResponseDto })
  @ApiNotFoundResponse({ description: 'Experience not found.' })
  public async getExperienceById(
    @Param('id', ParseIntPipe) experienceId: number,
  ): Promise<Experience> {
    return this.experienceService.getExperienceById(experienceId);
  }

  @Post()
  @Roles(UserEnum.ADMIN)
  @UseGuards(AuthRoleGard)
  @ApiOperation({ summary: 'Create experience', description: 'Creates a new experience. Admin only.' })
  @ApiBearerAuth()
  @ApiCreatedResponse({ description: 'Experience created.', type: ExperienceResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid input.' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async createExperience(
    @Body() body: CreateExperienceDto,
  ): Promise<Experience> {
    return this.experienceService.createExperience(body);
  }

  @Post('book')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Book experience', description: 'Books an experience for the authenticated user.' })
  @ApiBearerAuth()
  @ApiCreatedResponse({ description: 'Experience booked.', type: ExperienceBookingResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid input or not available.' })
  @ApiNotFoundResponse({ description: 'Experience not found.' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async bookExperience(
    @UserId() userId: number,
    @Body() body: BookExperienceDto,
  ): Promise<ExperienceBooking> {
    return this.experienceService.bookExperience(userId, body);
  }

  @Get('my-bookings')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'List my bookings', description: 'Returns all experience bookings for the authenticated user.' })
  @ApiBearerAuth()
  @ApiOkResponse({ description: 'Bookings retrieved.', type: [ExperienceBookingResponseDto] })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async getMyBookings(
    @UserId() userId: number,
  ): Promise<ExperienceBooking[]> {
    return this.experienceService.getMyBookings(userId);
  }

  @Post(':id/cancel')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Cancel booking', description: 'Cancels an experience booking.' })
  @ApiParam({ name: 'id', type: Number, description: 'Booking ID.' })
  @ApiBearerAuth()
  @ApiOkResponse({ description: 'Booking cancelled.', type: ExperienceBookingResponseDto })
  @ApiNotFoundResponse({ description: 'Booking not found.' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async cancelBooking(
    @Param('id', ParseIntPipe) bookingId: number,
    @UserId() userId: number,
  ): Promise<ExperienceBooking> {
    return this.experienceService.cancelBooking(bookingId, userId);
  }

  @Get('all')
  @Roles(UserEnum.ADMIN)
  @UseGuards(AuthRoleGard)
  @ApiOperation({ summary: 'List all experiences (admin)', description: 'Returns all experiences including inactive ones. Admin only.' })
  @ApiBearerAuth()
  @ApiOkResponse({ description: 'All experiences retrieved.', type: [ExperienceResponseDto] })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async getAllExperiences(): Promise<Experience[]> {
    return this.experienceService.getAllExperiences();
  }
}