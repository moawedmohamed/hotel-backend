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
    OneToMany,
} from 'typeorm';
import { Hotel } from '../hotel/hotel.entity';
import { Reservation } from '../reservations/reservation.entity';

@Entity('rooms')
@Index(['hotelId', 'roomNumber'], { unique: true })
export class Room {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    title!: string;

    @Column({ type: 'text', nullable: true })
    description?: string;

    @Column({
        type: 'decimal',
        precision: 10,
        scale: 2,
        transformer: {
            to: (value: number) => value,
            from: (value: string) => Number(value),
        },
    })
    price!: number;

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

    @Column({ type: 'jsonb', nullable: true, default: [] })
    amenities!: string[]
    // @OneToMany(() => Booking, (booking) => booking.room)
    // bookings: Booking[];

    @OneToMany(() => Reservation, (reservation) => reservation.room)
    reservations!: Reservation[];
    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}