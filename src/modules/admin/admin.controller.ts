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
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { DashboardStatsResponseDto } from './dtos/dashboard-stats-response.dto';
import { RoomResponseDto } from 'src/modules/rooms/dtos/room-response.dto';
import { ReservationPageResponseDto } from './dtos/reservation-page-response.dto';
import { ReservationResponseDto } from 'src/modules/reservations/dtos/reservation-response.dto';
import { PaymentPageResponseDto } from './dtos/payment-page-response.dto';
import { ReportsResponseDto } from './dtos/reports-response.dto';
import { MessageResponseDto } from 'src/common/dtos/message-response.dto';

@ApiTags('Admin')
@ApiBearerAuth()
@Controller('api/admin')
@Roles(UserEnum.ADMIN)
@UseGuards(AuthRoleGard)
export class AdminController {
  constructor(private readonly adminService: AdminService) { }

  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard stats', description: 'Returns overall dashboard statistics for the admin panel.' })
  @ApiOkResponse({ description: 'Dashboard stats retrieved.', type: DashboardStatsResponseDto })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async getDashboardStats(): Promise<DashboardStatsResponseDto> {
    return this.adminService.getDashboardStats();
  }

  @Patch('rooms/:id')
  @ApiOperation({ summary: 'Update room (admin)', description: 'Updates a room\'s details.' })
  @ApiParam({ name: 'id', type: Number, description: 'Room ID.' })
  @ApiOkResponse({ description: 'Room updated.', type: RoomResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid input.' })
  @ApiNotFoundResponse({ description: 'Room not found.' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async updateRoom(
    @Param('id', ParseIntPipe) roomId: number,
    @Body() body: ManageRoomDto,
  ) {
    return this.adminService.updateRoom(roomId, body);
  }

  @Delete('rooms/:id')
  @ApiOperation({ summary: 'Delete room (admin)', description: 'Deletes a room by ID.' })
  @ApiParam({ name: 'id', type: Number, description: 'Room ID.' })
  @ApiOkResponse({ description: 'Room deleted.', type: MessageResponseDto })
  @ApiNotFoundResponse({ description: 'Room not found.' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async deleteRoom(@Param('id', ParseIntPipe) roomId: number) {
    return this.adminService.deleteRoom(roomId);
  }

  @Patch('rooms/:id/toggle-availability')
  @ApiOperation({ summary: 'Toggle room availability', description: 'Toggles whether a room is available for booking.' })
  @ApiParam({ name: 'id', type: Number, description: 'Room ID.' })
  @ApiOkResponse({ description: 'Room availability toggled.', type: RoomResponseDto })
  @ApiNotFoundResponse({ description: 'Room not found.' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async toggleRoomAvailability(
    @Param('id', ParseIntPipe) roomId: number,
  ) {
    return this.adminService.toggleRoomAvailability(roomId);
  }

  @Get('reservations')
  @ApiOperation({ summary: 'List all reservations (admin)', description: 'Returns paginated reservations for the admin panel.' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number.' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page.' })
  @ApiOkResponse({ description: 'Reservations retrieved.', type: ReservationPageResponseDto })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async getAllReservations(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.adminService.getAllReservations(
      Number(page),
      Number(limit),
    );
  }

  @Patch('reservations/:id/status')
  @ApiOperation({ summary: 'Update reservation status', description: 'Updates the status of a reservation (check-in / check-out / confirm / cancel).' })
  @ApiParam({ name: 'id', type: Number, description: 'Reservation ID.' })
  @ApiOkResponse({ description: 'Reservation status updated.', type: ReservationResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid status value.' })
  @ApiNotFoundResponse({ description: 'Reservation not found.' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async updateReservationStatus(
    @Param('id', ParseIntPipe) reservationId: number,
    @Body() body: CheckInOutDto,
  ) {
    return this.adminService.updateReservationStatus(reservationId, body);
  }

  @Delete('reservations/:id')
  @ApiOperation({ summary: 'Delete reservation (admin)', description: 'Deletes a reservation by ID.' })
  @ApiParam({ name: 'id', type: Number, description: 'Reservation ID.' })
  @ApiOkResponse({ description: 'Reservation deleted.', type: MessageResponseDto })
  @ApiNotFoundResponse({ description: 'Reservation not found.' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async deleteReservation(
    @Param('id', ParseIntPipe) reservationId: number,
  ) {
    return this.adminService.deleteReservation(reservationId);
  }

  @Delete('guests/:id')
  @ApiOperation({ summary: 'Delete guest (admin)', description: 'Deletes a guest by ID.' })
  @ApiParam({ name: 'id', type: Number, description: 'Guest ID.' })
  @ApiOkResponse({ description: 'Guest deleted.', type: MessageResponseDto })
  @ApiNotFoundResponse({ description: 'Guest not found.' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async deleteGuest(@Param('id', ParseIntPipe) guestId: number) {
    return this.adminService.deleteGuest(guestId);
  }

  @Get('payments')
  @ApiOperation({ summary: 'List all payments (admin)', description: 'Returns paginated payments for the admin panel.' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number.' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page.' })
  @ApiOkResponse({ description: 'Payments retrieved.', type: PaymentPageResponseDto })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async getAllPayments(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.adminService.getAllPayments(Number(page), Number(limit));
  }

  @Delete('payments/:id')
  @ApiOperation({ summary: 'Delete payment (admin)', description: 'Deletes a payment by ID.' })
  @ApiParam({ name: 'id', type: Number, description: 'Payment ID.' })
  @ApiOkResponse({ description: 'Payment deleted.', type: MessageResponseDto })
  @ApiNotFoundResponse({ description: 'Payment not found.' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async deletePayment(@Param('id', ParseIntPipe) paymentId: number) {
    return this.adminService.deletePayment(paymentId);
  }

  @Get('reports')
  @ApiOperation({ summary: 'Get reports', description: 'Generates analytics reports (revenue, top rooms, status breakdown).' })
  @ApiOkResponse({ description: 'Reports retrieved.', type: ReportsResponseDto })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async getReports(
    @Query() query: ReportQueryDto,
  ) {
    return this.adminService.getReports(query.range);
  }
}