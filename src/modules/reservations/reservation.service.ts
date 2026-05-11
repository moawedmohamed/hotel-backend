/* eslint-disable prettier/prettier */
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { Reservation } from './reservation.entity';
import { CreateReservationDto } from './dtos/create-reservation.dto';
import { Room } from '../rooms/rooms.entity';
import { ReservationStatus } from 'src/utils/enums';
import { differenceInCalendarDays } from 'date-fns';
import { DataSource } from 'typeorm';
import { MailService } from 'src/mail/mail.service';
import { Guest } from '../guest/guest.entity';
import { IReservationEmailContext } from 'src/utils/types';

@Injectable()
export class ReservationService {
  constructor(
    @InjectRepository(Guest)
    private readonly guestRepo: Repository<Guest>,
    @InjectRepository(Reservation)
    private readonly reservationRepo: Repository<Reservation>,
    private dataSource: DataSource,
    private readonly mailService: MailService
  ) { }

  /**
   * Creates a new reservation for the authenticated user.
   * Checks room availability and calculates total price automatically.
   * @param userId - The ID of the authenticated user.
   * @param body - Reservation details including roomId, checkIn, checkOut.
   * @returns The created reservation.
   * @throws NotFoundException if the room does not exist.
   * @throws BadRequestException if the room is not available or dates are invalid.
   */
  public async createReservation(
    body: CreateReservationDto,
  ): Promise<Reservation> {
    const guestId = body.guestId;
    const user = await this.guestRepo.findOne({ where: { id: guestId } });
    if (!user) throw new NotFoundException('User not found');

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const room = await queryRunner.manager.findOne(Room, {
        where: { id: body.roomId },
        lock: { mode: 'pessimistic_write' },
      })
      if (!room) throw new NotFoundException('Room not found');
      if (!room.isAvailable)
        throw new BadRequestException('Room is not available');

      const checkIn = new Date(body.checkIn);
      const checkOut = new Date(body.checkOut);

      if (checkOut <= checkIn)
        throw new BadRequestException('Check-out must be after check-in');

      // Check if room is already reserved in this period
      const conflict = await this.checkAvailability(room, checkIn, checkOut, queryRunner.manager)

      if (!conflict.available)
        throw new BadRequestException('Room is already reserved in this period');

      const numberOfNights = differenceInCalendarDays(checkOut, checkIn);
      const finalNights = numberOfNights === 0 ? 1 : numberOfNights
      const totalPrice = finalNights * parseFloat(room.price);

      const reservation = queryRunner.manager.create(Reservation, {
        guestId,
        roomId: body.roomId,
        checkIn,
        checkOut,
        numberOfNights,
        totalPrice,
        notes: body.notes ?? null,
      })
      const savedReservation = await queryRunner.manager.save(reservation);
      const reservationEmailContext: IReservationEmailContext = {
        reservationId: savedReservation.id,
        userName: user.username,
        roomType: room.type,
        checkIn: savedReservation.checkIn,
        checkOut: savedReservation.checkOut,
        totalPrice: savedReservation.totalPrice,
      };
      await queryRunner.commitTransaction();
      await this.mailService.queueReservationEmail(user.email, reservationEmailContext);
      await this.mailService.scheduleReminderEmail(user.email, reservationEmailContext);
      return savedReservation
    } catch (error) {
      console.log(error)
      await queryRunner.rollbackTransaction();
      throw error

    } finally {
      await queryRunner.release();
    }
  }



  /**
   * Retrieves all reservations for the authenticated user.
   * @param userId - The ID of the authenticated user.
   * @returns Array of reservations with room details.
   */
  public async getMyReservations(guestId: number): Promise<Reservation[]> {
    return this.reservationRepo.find({
      where: { guestId },
      relations: ['room'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Retrieves a specific reservation by ID.
   * Only the owner can view their reservation.
   * @param reservationId - The ID of the reservation.
   * @param userId - The ID of the authenticated user.
   * @returns The reservation with room details.
   * @throws NotFoundException if the reservation does not exist.
   * @throws BadRequestException if the user is not the owner.
   */
  public async getReservationById(
    reservationId: number,
    guestId: number,
  ): Promise<Reservation> {
    const reservation = await this.reservationRepo.findOne({
      where: { id: reservationId },
      relations: ['room'],
    });
    if (!reservation) throw new NotFoundException('Reservation not found');
    if (reservation.guestId !== guestId)
      throw new BadRequestException('You are not authorized to view this reservation');
    return reservation;
  }

  /**
   * Cancels a reservation.
   * Only pending or confirmed reservations can be cancelled.
   * @param reservationId - The ID of the reservation to cancel.
   * @param userId - The ID of the authenticated user.
   * @returns The updated reservation.
   * @throws NotFoundException if the reservation does not exist.
   * @throws BadRequestException if the reservation cannot be cancelled.
   */
  public async cancelReservation(
    reservationId: number,
    guestId: number,
  ): Promise<Reservation> {
    const reservation = await this.reservationRepo.findOne({
      where: { id: reservationId },
    });
    if (!reservation) throw new NotFoundException('Reservation not found');
    if (reservation.guestId !== guestId)
      throw new BadRequestException('You are not authorized to cancel this reservation');
    if (
      reservation.status === ReservationStatus.CANCELLED ||
      reservation.status === ReservationStatus.COMPLETED
    )
      throw new BadRequestException(
        'Reservation cannot be cancelled at this stage',
      );

    reservation.status = ReservationStatus.CANCELLED;
    reservation.cancelledAt = new Date();
    return this.reservationRepo.save(reservation);
  }

  /**
   * Checks if a room is available for the given date range.
   * @param roomId - The ID of the room.
   * @param checkIn - Check-in date string.
   * @param checkOut - Check-out date string.
   * @returns Object indicating availability.
   */
  public async checkAvailability(
    room: Room,
    checkIn: Date,
    checkOut: Date,
    manager?: EntityManager
  ): Promise<{ available: boolean; message: string }> {
    const { id: roomId } = room;
    if (!room.isAvailable)
      return { available: false, message: 'Room is not available' };
    const repo = manager ? manager.getRepository(Reservation) : this.reservationRepo
    const conflict = await repo
      .createQueryBuilder('r')
      .where('r.roomId = :roomId', { roomId })
      .andWhere('r.status != :cancelled', {
        cancelled: ReservationStatus.CANCELLED,
      })
      .andWhere('r.checkIn < :checkOut AND r.checkOut > :checkIn', {
        checkIn,
        checkOut
      })
      .getOne();

    if (conflict)
      return { available: false, message: 'Room is already booked in this period' };

    return { available: true, message: 'Room is available' };
  }

  /**
   * Retrieves all reservations. Accessible by admin only.
   * @returns Array of all reservations with user and room details.
   */
  public async getAllReservations(): Promise<Reservation[]> {
    return this.reservationRepo.find({
      relations: ['user', 'room'],
      order: { createdAt: 'DESC' },
    });
  }
}
