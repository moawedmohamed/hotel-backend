/* eslint-disable prettier/prettier */
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CURRENT_TIMESTAMP } from 'src/utils/constants';
import { Hotel } from '../hotel/hotel.entity';

@Entity({ name: 'experiences' })
export class Experience {
  @PrimaryGeneratedColumn()
  id!: number;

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

  @Column({ type: 'timestamp', default: () => CURRENT_TIMESTAMP as string })
  createdAt!: Date;

  @Column({
    type: 'timestamp',
    default: CURRENT_TIMESTAMP as string,
    onUpdate: CURRENT_TIMESTAMP as string,
  })
  updatedAt!: Date;

  @ManyToOne(() => Hotel, { onDelete: 'CASCADE' })
  @JoinColumn()
  hotel!: Hotel;

  @Column()
  hotelId!: number;
}