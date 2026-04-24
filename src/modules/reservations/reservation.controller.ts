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

@Controller('reservations')
export class ReservationController {
  constructor(private readonly reservationService: ReservationService) {}

  /**
   * Creates a new reservation for the authenticated user.
   */
  @Post()
  @UseGuards(AuthGuard)
  public async createReservation(
    @UserId() userId: number,
    @Body() body: CreateReservationDto,
  ): Promise<Reservation> {
    return this.reservationService.createReservation(userId, body);
  }

  /**
   * Retrieves all reservations of the authenticated user.
   */
  @Get('my-reservations')
  @UseGuards(AuthGuard)
  public async getMyReservations(
    @UserId() userId: number,
  ): Promise<Reservation[]> {
    return this.reservationService.getMyReservations(userId);
  }

  /**
   * Checks room availability for a given date range.
   */
  @Get('check-availability')
  public async checkAvailability(
    @Query('roomId', ParseIntPipe) roomId: number,
    @Query('checkIn') checkIn: string,
    @Query('checkOut') checkOut: string,
  ): Promise<{ available: boolean; message: string }> {
    return this.reservationService.checkAvailability(roomId, checkIn, checkOut);
  }

  /**
   * Retrieves a specific reservation by ID.
   */
  @Get(':id')
  @UseGuards(AuthGuard)
  public async getReservationById(
    @Param('id', ParseIntPipe) reservationId: number,
    @UserId() userId: number,
  ): Promise<Reservation> {
    return this.reservationService.getReservationById(reservationId, userId);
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