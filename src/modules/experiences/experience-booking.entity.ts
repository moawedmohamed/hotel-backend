/* eslint-disable prettier/prettier */
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CURRENT_TIMESTAMP } from 'src/utils/constants';
import { User } from '../users/users.entity';
import { Experience } from './experience.entity';

export enum ExperienceBookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
}

@Entity({ name: 'experience_bookings' })
export class ExperienceBooking {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'date' })
  bookingDate!: Date;

  @Column({ type: 'int', default: 1 })
  numberOfPersons!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  totalPrice!: number;

  @Column({
    type: 'enum',
    enum: ExperienceBookingStatus,
    default: ExperienceBookingStatus.PENDING,
  })
  status!: ExperienceBookingStatus;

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

  @ManyToOne(() => Experience, { onDelete: 'CASCADE' })
  @JoinColumn()
  experience!: Experience;

  @Column()
  experienceId!: number;
}