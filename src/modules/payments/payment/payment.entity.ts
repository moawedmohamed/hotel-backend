/* eslint-disable prettier/prettier */
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Reservation } from '../../reservations/reservation.entity';
import { PaymentMethod, PaymentStatus } from 'src/utils/enums';

@Entity({ name: 'payments' })
export class Payment {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount!: number;

  @Column({
    type: 'enum',
    enum: PaymentMethod,
    nullable: true,
  })
  paymentMethod?: PaymentMethod | null;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  status!: PaymentStatus;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  transactionId?: string | null;

  @Column({
    type: 'text',
    nullable: true,
  })
  receiptUrl?: string | null;

  @Column({
    type: 'text',
    nullable: true,
  })
  notes?: string | null;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  paidAt?: Date | null;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  refundedAt?: Date | null;

  @Column({
    type: 'text',
    nullable: true,
  })
  stripeSessionId?: string | null;

  @Column({
    type: 'text',
    nullable: true,
  })
  stripePaymentIntentId?: string | null;

  @Column({
    type:'text',
    nullable: true,
  })
  stripeEventId?: string | null;

  @CreateDateColumn({ precision: 6 })
  createdAt!: Date;

  @UpdateDateColumn({ precision: 6 })
  updatedAt!: Date;

  @Column({ default: 'usd' })
  currency!: string;

  // Each payment belongs to one reservation
  @ManyToOne(() => Reservation, { onDelete: 'CASCADE' })
  @JoinColumn()
  reservation!: Reservation;

  @Column()
  reservationId!: number;
}