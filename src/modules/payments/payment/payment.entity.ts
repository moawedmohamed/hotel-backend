/* eslint-disable prettier/prettier */
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/users.entity';
import { Reservation } from '../../reservations/reservation.entity';
import { PaymentMethod, PaymentStatus } from 'src/utils/enums'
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
  receiptUrl!: string | null;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @Column({ type: 'timestamp', nullable: true })
  paidAt!: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  refundedAt!: Date | null;


  @Column({ nullable: true })
  stripeSessionId?: string;

  @Column({ type: "text", nullable: true })
  stripePaymentIntentId?: string | null;

  @Column({ nullable: true })
  stripeEventId?: string;

  @CreateDateColumn({ precision: 6 })
  createdAt!: Date;

  @UpdateDateColumn({ precision: 6 })
  updatedAt!: Date;

  @Column({ default: 'usd' })
  currency!: string;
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