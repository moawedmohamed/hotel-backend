/* eslint-disable prettier/prettier */
import {
  Column,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn
} from 'typeorm';
import { User } from '../users/users.entity';
import { CURRENT_TIMESTAMP } from 'src/utils/constants';
import { Reservation } from '../reservations/reservation.entity';

@Entity({ name: 'guests' })
export class Guest {
  @PrimaryGeneratedColumn()
  id!: number;
  
  @Column({ type: 'varchar', length: 50 })
  fullName!: string;

  @Column({ unique: true })
  email!: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phoneNumber!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  nationality!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  passportNumber!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  address!: string | null;

  @Column({ type: 'timestamp', default: () => CURRENT_TIMESTAMP as string })
  createdAt!: Date;

  @Column({
    type: 'timestamp',
    default: CURRENT_TIMESTAMP as string,
    onUpdate: CURRENT_TIMESTAMP as string,
  })
  updatedAt!: Date;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn()
  user!: User;
  @OneToMany(() => Reservation, (reservation) => reservation.guest)
  reservations!: Reservation[];
  @Column()
  userId!: number;
}