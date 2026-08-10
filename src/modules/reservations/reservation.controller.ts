/* eslint-disable prettier/prettier */
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ReservationService } from './reservation.service';
import { CreateReservationDto } from './dtos/create-reservation.dto';
import { AuthRoleGard } from '../users/guard/auth-role.guard';
import { Roles } from '../users/decorators/user.role.decorator';
import { UserId } from '../users/decorators/userId.decorator';
import { UserEnum } from 'src/utils/enums';
import { Reservation } from './reservation.entity';
import { Room } from '../rooms/rooms.entity';
import { Repository } from 'typeorm';
import { CheckAvailabilityDto } from './dtos/check-availability.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { ReservationResponseDto } from './dtos/reservation-response.dto';
import { AvailabilityResponseDto } from 'src/common/dtos/boolean-message-response.dto';

@ApiTags('Reservations')
@Controller('api/reservations')
export class ReservationController {
  constructor(
    private readonly reservationService: ReservationService,
    @InjectRepository(Room)
    private readonly roomRepo: Repository<Room>,
  ) { }

  /**
   * Creates a new reservation for the authenticated user.
   */
  @Post()
  @ApiOperation({
    summary: 'Create reservation',
    description: 'Creates a reservation for a guest and calculates total price based on dates.',
  })
  @ApiCreatedResponse({ description: 'Reservation created successfully.', type: ReservationResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid input or room is not available.' })
  @ApiNotFoundResponse({ description: 'Guest or room not found.' })
  public async createReservation(
    @Body() body: CreateReservationDto,
  ): Promise<ReservationResponseDto> {
    const reservation = await this.reservationService.createReservation(body);
    return ReservationResponseDto.fromEntity(reservation);
  }

  /**
   * Retrieves all reservations of the authenticated user.
   */
  @Get('my-reservations')
  @ApiOperation({
    summary: 'List my reservations',
    description: 'Returns all reservations for a guest ID.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: { guestId: { type: 'number', example: 8 } },
      required: ['guestId'],
    },
  })
  @ApiOkResponse({ description: 'Reservations retrieved successfully.', type: [ReservationResponseDto] })
  @ApiBadRequestResponse({ description: 'Invalid guest ID.' })
  public async getMyReservations(
    @Body() guestId: number,
  ): Promise<ReservationResponseDto[]> {
    const reservations = await this.reservationService.getMyReservations(guestId);
    return reservations.map((reservation) => ReservationResponseDto.fromEntity(reservation));
  }

  /**
   * Checks room availability for a given date range.
   */
  @Get('check-availability')
  @ApiOperation({
    summary: 'Check availability',
    description: 'Checks if a room is available for the given date range.',
  })
  @ApiQuery({ name: 'roomId', type: Number, required: true })
  @ApiQuery({ name: 'checkIn', type: String, required: true })
  @ApiQuery({ name: 'checkOut', type: String, required: true })
  @ApiOkResponse({ description: 'Availability check result.', type: AvailabilityResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid date range.' })
  @ApiNotFoundResponse({ description: 'Room not found.' })
  public async checkAvailability(
    @Query() query: CheckAvailabilityDto
  ): Promise<AvailabilityResponseDto> {
    const { roomId, checkIn, checkOut } = query;
    const room = await this.roomRepo.findOne({ where: { id: roomId } });
    if (!room) throw new Error('Room not found');
    return this.reservationService.checkAvailability(room, new Date(checkIn), new Date(checkOut));
  }

  /**
   * Retrieves a specific reservation by ID.
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get reservation by ID',
    description: 'Returns reservation details for a guest when authorized.',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({
    schema: {
      type: 'object',
      properties: { guestId: { type: 'number', example: 8 } },
      required: ['guestId'],
    },
  })
  @ApiOkResponse({ description: 'Reservation retrieved successfully.', type: ReservationResponseDto })
  @ApiBadRequestResponse({ description: 'Not authorized to view this reservation.' })
  @ApiNotFoundResponse({ description: 'Reservation not found.' })
  public async getReservationById(
    @Param('id', ParseIntPipe) reservationId: number,
    @Body() guestId: number,

  ): Promise<ReservationResponseDto> {
    const reservation = await this.reservationService.getReservationById(reservationId, guestId);
    return ReservationResponseDto.fromEntity(reservation);
  }

  /**
   * Cancels a reservation.
   */
  @Post(':id/cancel')
  @ApiOperation({
    summary: 'Cancel reservation',
    description: 'Cancels a reservation for the authenticated guest.',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiBearerAuth()
  @ApiOkResponse({ description: 'Reservation cancelled successfully.', type: ReservationResponseDto })
  @ApiBadRequestResponse({ description: 'Reservation cannot be cancelled.' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  @ApiNotFoundResponse({ description: 'Reservation not found.' })
  public async cancelReservation(
    @Param('id', ParseIntPipe) reservationId: number,
    @UserId() guestId: number,
  ): Promise<ReservationResponseDto> {
    const reservation = await this.reservationService.cancelReservation(reservationId, guestId);
    return ReservationResponseDto.fromEntity(reservation);
  }

  /**
   * Retrieves all reservations. Accessible by admin only.
   */
  @Get()
  @Roles(UserEnum.ADMIN)
  @UseGuards(AuthRoleGard)
  @ApiOperation({
    summary: 'List all reservations (admin)',
    description: 'Returns all reservations for admins.',
  })
  @ApiBearerAuth()
  @ApiOkResponse({ description: 'Reservations retrieved successfully.', type: [ReservationResponseDto] })
  @ApiBadRequestResponse({ description: 'Invalid request.' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async getAllReservations(): Promise<ReservationResponseDto[]> {
    const reservations = await this.reservationService.getAllReservations();
    return reservations.map((reservation) => ReservationResponseDto.fromEntity(reservation));
  }
}