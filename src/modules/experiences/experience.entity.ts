/* eslint-disable prettier/prettier */
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
} from 'typeorm';
import { AppBaseEntity } from 'src/common/database/app-base.entity';
import { Hotel } from '../hotel/hotel.entity';

@Entity({ name: 'experiences' })
export class Experience extends AppBaseEntity {

  @Column({ type: 'varchar', length: 150 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price!: number;

  @Column({ type: 'int' })
  durationMinutes!: number;

  @Column({ type: 'int', default: 10 })
  maxCapacity!: number;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @Column('json', { nullable: true })
  images!: string[] | null;

  @ManyToOne(() => Hotel, { onDelete: 'CASCADE' })
  @JoinColumn()
  hotel!: Hotel;

  @Column()
  hotelId!: number;
}