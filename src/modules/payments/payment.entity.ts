/* eslint-disable prettier/prettier */
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CURRENT_TIMESTAMP } from 'src/utils/constants';
import { User } from '../users/users.entity';
import { Reservation } from '../reservations/reservation.entity';

export enum PaymentMethod {
  CREDIT_CARD = 'credit_card',
  CASH = 'cash',
}

export enum PaymentStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  REFUNDED = 'refunded',
  FAILED = 'failed',
}

@Entity({ name: 'payments' })
export class Payment {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount!: number;

  @Column({ type: 'enum', enum: PaymentMethod })
  paymentMethod!: PaymentMethod;

  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.PENDING })
  status!: PaymentStatus;

  @Column({ type: 'varchar', length: 255, nullable: true })
  transactionId!: string | null;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @Column({ type: 'timestamp', nullable: true })
  paidAt!: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  refundedAt!: Date | null;

  @Column({ type: 'timestamp', default: () => CURRENT_TIMESTAMP as string })
  createdAt!: Date;

  @Column({
    type: 'timestamp',
    default: CURRENT_TIMESTAMP as string,
    onUpdate: CURRENT_TIMESTAMP as string,
  })
  updatedAt!: Date;

  // Each payment belongs to one reservation
  @OneToOne(() => Reservation, { onDelete: 'CASCADE' })
  @JoinColumn()
  reservation!: Reservation;

  @Column()
  reservationId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn()
  user!: User;
 
  @Column()
  userId!: number;
}