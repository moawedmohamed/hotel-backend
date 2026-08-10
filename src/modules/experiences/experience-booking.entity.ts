/* eslint-disable prettier/prettier */
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
} from 'typeorm';
import { AppBaseEntity } from 'src/common/database/app-base.entity';
import { User } from '../users/users.entity';
import { Experience } from './experience.entity';

export enum ExperienceBookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
}

@Entity({ name: 'experience_bookings' })
export class ExperienceBooking extends AppBaseEntity {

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