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
import { ReservationService } from './reservation.service';
import { CreateReservationDto } from './dtos/create-reservation.dto';
import { AuthGuard } from '../users/guard/auth.guard';
import { AuthRoleGard } from '../users/guard/auth-role.guard';
import { Roles } from '../users/decorators/user.role.decorator';
import { UserId } from '../users/decorators/userId.decorator';
import { UserEnum } from 'src/utils/enums';
import { Reservation } from './reservation.entity';
import { Room } from '../rooms/rooms.entity';
import { Repository } from 'typeorm';
import { CheckAvailabilityDto } from './dtos/check-availability.dto';
import { InjectRepository } from '@nestjs/typeorm';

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
  public async createReservation(
    @Body() body: CreateReservationDto,
  ): Promise<Reservation> {
    return this.reservationService.createReservation(body);
  }

  /**
   * Retrieves all reservations of the authenticated user.
   */
  @Get('my-reservations')
  public async getMyReservations(
    @Body() guestId: number,
  ): Promise<Reservation[]> {
    return this.reservationService.getMyReservations(guestId);
  }

  /**
   * Checks room availability for a given date range.
   */
  @Get('check-availability')
  public async checkAvailability(
    @Query() query: CheckAvailabilityDto
  ): Promise<{ available: boolean; message: string }> {
    const { roomId, checkIn, checkOut } = query;
    const room = await this.roomRepo.findOne({ where: { id: roomId } });
    if (!room) throw new Error('Room not found');
    return this.reservationService.checkAvailability(room, new Date(checkIn), new Date(checkOut));
  }

  /**
   * Retrieves a specific reservation by ID.
   */
  @Get(':id')
  public async getReservationById(
    @Param('id', ParseIntPipe) reservationId: number,
    @Body() guestId: number,

  ): Promise<Reservation> {
    return this.reservationService.getReservationById(reservationId, guestId);
  }

  /**
   * Cancels a reservation.
   */
  @Post(':id/cancel')
  @UseGuards(AuthGuard)
  public async cancelReservation(
    @Param('id', ParseIntPipe) reservationId: number,
    @UserId() userId: number,
  ): Promise<Reservation> {
    return this.reservationService.cancelReservation(reservationId, userId);
  }

  /**
   * Retrieves all reservations. Accessible by admin only.
   */
  @Get()
  @Roles(UserEnum.ADMIN)
  @UseGuards(AuthRoleGard)
  public async getAllReservations(): Promise<Reservation[]> {
    return this.reservationService.getAllReservations();
  }
}