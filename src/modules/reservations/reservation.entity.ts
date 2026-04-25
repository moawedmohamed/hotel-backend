/* eslint-disable prettier/prettier */
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CURRENT_TIMESTAMP } from 'src/utils/constants';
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

  @Column({ type: 'timestamp', default: () => CURRENT_TIMESTAMP as string })
  createdAt!: Date;

  @Column({
    type: 'timestamp',
    default: CURRENT_TIMESTAMP as string,
    onUpdate: CURRENT_TIMESTAMP as string,
  })
  updatedAt!: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn()
  user!: User;

  @Column()
  userId!: number;

  @ManyToOne(() => Room, { onDelete: 'CASCADE' })
  @JoinColumn()
  room!: Room;

  @ManyToOne(() => Guest, (guest) => guest.reservations)
  @JoinColumn({ name: 'guestId' })
  guest!: Guest;

  @Column()
  guestId!: number;

  @Column()
  roomId!: number;
}