/* eslint-disable prettier/prettier */
import {
  Column,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { AppBaseEntity } from 'src/common/database/app-base.entity';
import { User } from '../users/users.entity';
import { Reservation } from '../reservations/reservation.entity';

@Entity({ name: 'guests' })
export class Guest extends AppBaseEntity {

  @Column({ type: 'varchar', length: 50 })
  username!: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  email!: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phoneNumber!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  nationality!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  passportNumber!: string | null;

  @Column({ type: 'date', nullable: true })
  passportExpiry!: Date | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  address!: string | null;

  @OneToOne(() => User, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn()
  user?: User | null;

  @Column({ nullable: true })
  userId?: number | null;
  @OneToMany(() => Reservation, (reservation) => reservation.guest)
  reservations?: Reservation[];
}