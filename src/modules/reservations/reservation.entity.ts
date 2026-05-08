/* eslint-disable prettier/prettier */
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../users/users.entity';
import { Room } from '../rooms/rooms.entity';
import { ReservationStatus } from 'src/utils/enums';
import { Guest } from '../guest/guest.entity';

@Entity({ name: 'reservations' })
@Index(['checkIn', 'checkOut', 'roomId'])
@Index(['status'])
export class Reservation {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'date' })
  checkIn!: Date;

  @Column({ type: 'date' })
  checkOut!: Date;

  @Column({ type: 'int' })
  numberOfNights!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  totalPrice!: number;

  @Column({
    type: 'enum',
    enum: ReservationStatus,
    default: ReservationStatus.PENDING,
  })
  status!: ReservationStatus;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @Column({ type: 'timestamp', nullable: true })
  cancelledAt!: Date | null;

  @CreateDateColumn({ precision: 6 })
  createdAt!: Date;

  @UpdateDateColumn({ precision: 6 })
  updatedAt!: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn()
  user?: User;

  @Column({ nullable: true })
  userId?: number;

  @ManyToOne(() => Room, { onDelete: 'CASCADE' })
  @JoinColumn()
  room!: Room;

  @ManyToOne(() => Guest, (guest) => guest.reservations)
  @JoinColumn({ name: 'guestId' })
  guest!: Guest;

  @Column()
  guestId!: number;

  @Column({ name: "roomId" })
  roomId!: number;
}