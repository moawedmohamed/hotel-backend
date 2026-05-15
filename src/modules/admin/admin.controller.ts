/* eslint-disable prettier/prettier */
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { ManageRoomDto } from './dtos/manage-room.dto';
import { CheckInOutDto } from './dtos/checkin-checkout.dto';
import { AuthRoleGard } from '../users/guard/auth-role.guard';
import { Roles } from '../users/decorators/user.role.decorator';
import { UserEnum } from 'src/utils/enums';
import { ReportQueryDto } from './dtos/reportQuery.dto';

@Controller('api/admin')
@Roles(UserEnum.ADMIN)
@UseGuards(AuthRoleGard)
export class AdminController {
  constructor(private readonly adminService: AdminService) { }

  // ============================================
  // Dashboard Stats
  // ============================================

  /**
   * Returns overall dashboard statistics.
   */
  @Get('dashboard')
  public async getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  // ============================================
  // Manage Rooms
  // ============================================

  /**
   * Updates a room's details.
   */
  @Patch('rooms/:id')
  public async updateRoom(
    @Param('id', ParseIntPipe) roomId: number,
    @Body() body: ManageRoomDto,
  ) {
    return this.adminService.updateRoom(roomId, body);
  }

  /**
   * Deletes a room.
   */
  @Delete('rooms/:id')
  public async deleteRoom(@Param('id', ParseIntPipe) roomId: number) {
    return this.adminService.deleteRoom(roomId);
  }

  /**
   * Toggles room availability.
   */
  @Patch('rooms/:id/toggle-availability')
  public async toggleRoomAvailability(
    @Param('id', ParseIntPipe) roomId: number,
  ) {
    return this.adminService.toggleRoomAvailability(roomId);
  }

  // ============================================
  // Reservations Control
  // ============================================

  /**
   * Retrieves all reservations.
   */
  @Get('reservations')
  public async getAllReservations(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.adminService.getAllReservations(
      Number(page),
      Number(limit),
    );
  }

  /**
   * Updates reservation status (check-in / check-out / confirm / cancel).
   */
  @Patch('reservations/:id/status')
  public async updateReservationStatus(
    @Param('id', ParseIntPipe) reservationId: number,
    @Body() body: CheckInOutDto,
  ) {
    return this.adminService.updateReservationStatus(reservationId, body);
  }

  /**
   * Deletes a reservation by ID.
   */
  @Delete('reservations/:id')
  public async deleteReservation(
    @Param('id', ParseIntPipe) reservationId: number,
  ) {
    return this.adminService.deleteReservation(reservationId);
  }

  // ============================================
  // Guests Control
  // ============================================

  /**
   * Deletes a guest by ID.
   */
  @Delete('guests/:id')
  public async deleteGuest(@Param('id', ParseIntPipe) guestId: number) {
    return this.adminService.deleteGuest(guestId);
  }

  // ============================================
  // Payments
  // ============================================

  /**
   * Retrieves all payments.
   */
  @Get('payments')
  public async getAllPayments(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.adminService.getAllPayments(Number(page), Number(limit));
  }

  /**
   * Deletes a payment by ID.
   */
  @Delete('payments/:id')
  public async deletePayment(@Param('id', ParseIntPipe) paymentId: number) {
    return this.adminService.deletePayment(paymentId);
  }

  // ============================================
  // Reports
  // ============================================

  /**
   * Generates analytics reports.
   */
  @Get('reports')
  public async getReports(
    @Query() query: ReportQueryDto,
  ) {
    return this.adminService.getReports(query.range);
  }
}