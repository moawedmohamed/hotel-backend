/* eslint-disable prettier/prettier */
import { RoomType } from 'src/utils/enums';
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
    ManyToOne,
} from 'typeorm';
import { Hotel } from '../hotel/hotel.entity';

@Entity('rooms')
@Index(['hotelId', 'roomNumber'], { unique: true })
export class Room {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    title!: string;

    @Column({ type: 'text', nullable: true })
    description?: string;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    price!: string;

    @Column()
    capacity!: number;

    @Column({ unique: true })
    roomNumber!: number;

    @Column({ default: true })
    isAvailable!: boolean;

    @Column('json', { nullable: true })
    images!: string[];

    @Column({ type: 'enum', enum: RoomType })
    type!: RoomType;
    @ManyToOne(() => Hotel, (hotel) => hotel.rooms, {
        onDelete: 'CASCADE',
    })
    hotel!: Hotel;

    @Column()
    hotelId!: number;

    // @OneToMany(() => Booking, (booking) => booking.room)
    // bookings: Booking[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}