/* eslint-disable prettier/prettier */
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
} from 'typeorm';
import { AppBaseEntity } from 'src/common/database/app-base.entity';
import { Hotel } from '../hotel/hotel.entity';
import { Reservation } from '../reservations/reservation.entity';
@Index(['reservationId'], { unique: true })
@Entity({ name: 'reviews' })
export class Review extends AppBaseEntity {

  @Column({ type: 'int' })
  rating!: number;

  @Column({ type: 'text' })
  comment!: string;

  @ManyToOne(() => Hotel, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'hotelId' })
  hotel!: Hotel;

  @Column()
  hotelId!: number;

  @ManyToOne(() => Reservation)
  @JoinColumn({ name: 'reservationId' })
  reservation!: Reservation;

  @Column()
  reservationId!: number;

}
