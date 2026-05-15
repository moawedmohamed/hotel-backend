/* eslint-disable prettier/prettier */
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Redis from 'ioredis';
import { User } from '../users/users.entity';
import { Room } from '../rooms/rooms.entity';
import { Hotel } from '../hotel/hotel.entity';
import { Reservation } from '../reservations/reservation.entity';
import { Payment } from '../payments/payment/payment.entity';
import { Guest } from '../guest/guest.entity';
import { ManageRoomDto } from './dtos/manage-room.dto';
import { CheckInOutDto } from './dtos/checkin-checkout.dto';
import { PaymentStatus, ReportRange, ReservationStatus } from 'src/utils/enums';
import { DashboardStats, PageResult, ReportsResult } from 'src/utils/types';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Room)
    private readonly roomRepo: Repository<Room>,
    @InjectRepository(Hotel)
    private readonly hotelRepo: Repository<Hotel>,
    @InjectRepository(Reservation)
    private readonly reservationRepo: Repository<Reservation>,
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(Guest)
    private readonly guestRepo: Repository<Guest>,
    @Inject('REDIS_CLIENT')
    private readonly redis: Redis,
  ) { }

  private isReservationStatus(value: unknown): value is ReservationStatus {
    return Object.values(ReservationStatus).includes(value as ReservationStatus);
  }

  private async clearRoomsCache() {
    const keys = await this.redis.keys('rooms:*');
    if (keys.length > 0) {
      await this.redis.del(keys);
    }
  }

  // ============================================
  // Dashboard Stats
  // ============================================

  /**
   * Returns overall dashboard statistics including revenue,
   * occupancy rate, total users, rooms, reservations, and payments.
   */
  public async getDashboardStats(): Promise<DashboardStats> {
    const totalUsers = await this.userRepo.count();
    const totalHotels = await this.hotelRepo.count();
    const totalRooms = await this.roomRepo.count();
    const availableRooms = await this.roomRepo.count({ where: { isAvailable: true } });

    const occupancyRate = totalRooms > 0
      ? (((totalRooms - availableRooms) / totalRooms) * 100).toFixed(1) + '%'
      : '0%';

    const totalReservations = await this.reservationRepo.count();
    const pendingReservations = await this.reservationRepo.count({
      where: { status: ReservationStatus.PENDING },
    });
    const confirmedReservations = await this.reservationRepo.count({
      where: { status: ReservationStatus.CONFIRMED },
    });
    const cancelledReservations = await this.reservationRepo.count({
      where: { status: ReservationStatus.CANCELLED },
    });

    // Total revenue from completed payments
    const revenueResult = await this.paymentRepo
      .createQueryBuilder('p')
      .select('SUM(p.amount)', 'total')
      .where('p.status = :status', { status: PaymentStatus.COMPLETED })
      .getRawOne<{ total: string }>();
    const totalRevenue = parseFloat(revenueResult?.total ?? '0');

    // Monthly revenue (current month)
    const now = new Date();
    const monthlyResult = await this.paymentRepo
      .createQueryBuilder('p')
      .select('SUM(p.amount)', 'total')
      .where('p.status = :status', { status: PaymentStatus.COMPLETED })
      .andWhere(
        'EXTRACT(MONTH FROM p.paidAt) = :month AND EXTRACT(YEAR FROM p.paidAt) = :year',
        {
          month: now.getMonth() + 1,
          year: now.getFullYear(),
        },
      )
      .getRawOne<{ total: string }>();
    const monthlyRevenue = parseFloat(monthlyResult?.total ?? '0');

    return {
      totalUsers,
      totalHotels,
      totalRooms,
      availableRooms,
      occupancyRate,
      totalReservations,
      pendingReservations,
      confirmedReservations,
      cancelledReservations,
      totalRevenue,
      monthlyRevenue,
    };
  }

  // ============================================
  // Manage Rooms
  // ============================================

  /**
   * Updates a room's details by ID.
   * @param roomId - The ID of the room to update.
   * @param body - The fields to update.
   * @returns The updated room.
   * @throws NotFoundException if room not found.
   */
  public async updateRoom(roomId: number, body: ManageRoomDto): Promise<Room> {
    const room = await this.roomRepo.findOne({ where: { id: roomId } });
    if (!room) throw new NotFoundException('Room not found');
    Object.assign(room, body);
    const saved = await this.roomRepo.save(room);
    await this.clearRoomsCache();
    return saved;
  }

  /**
   * Deletes a room by ID.
   * @param roomId - The ID of the room to delete.
   * @throws NotFoundException if room not found.
   */
  public async deleteRoom(roomId: number): Promise<{ message: string }> {
    const room = await this.roomRepo.findOne({ where: { id: roomId } });
    if (!room) throw new NotFoundException('Room not found');
    await this.roomRepo.remove(room);
    await this.clearRoomsCache();
    return { message: 'Room deleted successfully' };
  }

  /**
   * Toggles the availability status of a room.
   * @param roomId - The ID of the room.
   * @returns The updated room.
   * @throws NotFoundException if room not found.
   */
  public async toggleRoomAvailability(roomId: number): Promise<Room> {
    const room = await this.roomRepo.findOne({ where: { id: roomId } });
    if (!room) throw new NotFoundException('Room not found');
    room.isAvailable = !room.isAvailable;
    const saved = await this.roomRepo.save(room);
    await this.clearRoomsCache();
    return saved;
  }

  // ============================================
  // Reservations Control
  // ============================================

  /**
   * Updates the status of a reservation (check-in / check-out / confirm).
   * @param reservationId - The ID of the reservation.
   * @param body - The new status.
   * @returns The updated reservation.
   * @throws NotFoundException if reservation not found.
   */
  public async updateReservationStatus(
    reservationId: number,
    body: CheckInOutDto,
  ): Promise<Reservation> {
    const reservation = await this.reservationRepo.findOne({
      where: { id: reservationId },
    });
    if (!reservation) throw new NotFoundException('Reservation not found');

    const status: unknown = body.status;
    if (!this.isReservationStatus(status)) {
      throw new BadRequestException('Invalid reservation status');
    }

    reservation.status = status;
    if (status === ReservationStatus.CANCELLED) {
      reservation.cancelledAt = new Date();
    } else {
      reservation.cancelledAt = null;
    }
    return this.reservationRepo.save(reservation);
  }

  /**
   * Retrieves all reservations with user and room details.
   * @returns Array of all reservations.
   */
  public async getAllReservations(
    page: number,
    limit: number,
  ): Promise<PageResult<Reservation>> {
    const safePage = Math.max(1, page);
    const safeLimit = Math.max(1, limit);
    const skip = (safePage - 1) * safeLimit;

    const [reservations, total] = await this.reservationRepo.findAndCount({
      relations: ['guest', 'room'],
      order: { createdAt: 'DESC' },
      skip,
      take: safeLimit,
    });

    return {
      data: reservations,
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.ceil(total / safeLimit),
    };
  }

  // ============================================
  // Payments
  // ============================================

  /**
   * Retrieves all payments with reservation details.
   */
  public async getAllPayments(
    page: number,
    limit: number,
  ): Promise<PageResult<Payment>> {
    const safePage = Math.max(1, page);
    const safeLimit = Math.max(1, limit);
    const skip = (safePage - 1) * safeLimit;

    const [payments, total] = await this.paymentRepo.findAndCount({
      relations: ['reservation'],
      order: { createdAt: 'DESC' },
      skip,
      take: safeLimit,
    });

    return {
      data: payments,
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.ceil(total / safeLimit),
    };
  }

  /**
   * Deletes a payment by ID.
   */
  public async deletePayment(paymentId: number): Promise<{ message: string }> {
    const payment = await this.paymentRepo.findOne({ where: { id: paymentId } });
    if (!payment) throw new NotFoundException('Payment not found');
    await this.paymentRepo.remove(payment);
    return { message: 'Payment deleted successfully' };
  }

  // ============================================
  // Guests
  // ============================================

  /**
   * Deletes a guest by ID (removes related reservations first).
   */
  public async deleteGuest(guestId: number): Promise<{ message: string }> {
    const guest = await this.guestRepo.findOne({ where: { id: guestId } });
    if (!guest) throw new NotFoundException('Guest not found');
    await this.reservationRepo.delete({ guestId });
    await this.guestRepo.remove(guest);
    return { message: 'Guest deleted successfully' };
  }

  // ============================================
  // Reservations
  // ============================================

  /**
   * Deletes a reservation by ID.
   */
  public async deleteReservation(
    reservationId: number,
  ): Promise<{ message: string }> {
    const reservation = await this.reservationRepo.findOne({
      where: { id: reservationId },
    });
    if (!reservation) throw new NotFoundException('Reservation not found');
    await this.reservationRepo.remove(reservation);
    return { message: 'Reservation deleted successfully' };
  }

  // ============================================
  // Reports
  // ============================================

  /**
   * Generates an analytics report including revenue by month,
   * top booked rooms, and reservation trends.
   */
  public async getReports(range: ReportRange): Promise<ReportsResult> {
    const now = new Date();
    const startDate = new Date();

    switch (range) {
      case ReportRange.WEEK:
        startDate.setDate(now.getDate() - 7);
        break;

      case ReportRange.MONTH:
        startDate.setMonth(now.getMonth() - 1);
        break;

      case ReportRange.YEAR:
        startDate.setFullYear(now.getFullYear() - 1);
        break;
    }
    const revenueGroupFormat = range === ReportRange.WEEK ? 'YYYY-MM-DD' : 'YYYY-MM';

    // Revenue by period
    const revenueByMonth = await this.paymentRepo
      .createQueryBuilder('p')
      .select(`TO_CHAR(p.paidAt, '${revenueGroupFormat}')`, 'month')
      .addSelect('SUM(p.amount)', 'revenue')
      .where('p.status = :status', { status: PaymentStatus.COMPLETED })
      .andWhere('p.paidAt >= :startDate', { startDate })
      .groupBy('month')
      .orderBy('month', 'ASC')
      .getRawMany<{ month: string; revenue: string }>();

    // Top 5 most booked rooms
    const topBookedRooms = await this.reservationRepo
      .createQueryBuilder('r')
      .select('r.roomId', 'roomId')
      .addSelect('room.title', 'title')
      .addSelect('COUNT(r.id)', 'totalBookings')
      .leftJoin('r.room', 'room')
      .where('r.status != :cancelled', { cancelled: ReservationStatus.CANCELLED })
      .andWhere('r.createdAt >= :startDate', { startDate })
      .groupBy('r.roomId')
      .addGroupBy('room.title')
      .orderBy('"totalBookings"', 'DESC')
      .limit(5)
      .getRawMany<{ roomId: number; title: string; totalBookings: string }>();

    // Reservations by status
    const reservationsByStatus = await this.reservationRepo
      .createQueryBuilder('r')
      .select('r.status', 'status')
      .addSelect('COUNT(r.id)', 'count')
      .where('r.createdAt >= :startDate', { startDate })
      .groupBy('r.status')
      .getRawMany<{ status: string; count: string }>();

    return {
      revenueByMonth: revenueByMonth.map((r) => ({
        month: r.month,
        revenue: parseFloat(r.revenue),
      })),
      topBookedRooms: topBookedRooms.map((r) => ({
        roomId: r.roomId,
        title: r.title,
        totalBookings: Number(r.totalBookings),
      })),
      reservationsByStatus: reservationsByStatus.map((r) => ({
        status: r.status,
        count: Number(r.count),
      })),
    };
  }
}
