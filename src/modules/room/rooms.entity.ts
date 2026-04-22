/* eslint-disable prettier/prettier */
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
} from 'typeorm';

@Entity('rooms')
export class Room {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    title!: string;

    @Column({ type: 'text', nullable: true })
    description?: string;

    @Column('decimal')
    price!: number;

    @Column()
    capacity!: number;

    @Column({ default: true })
    isAvailable!: boolean;

    @Column('json', { nullable: true })
    images!: string[];

    @Column({ nullable: true })
    city!: string;
    @Column()
    type!: 'single' | 'double' | 'suite';
    // @ManyToOne(() => Hotel, (hotel) => hotel.rooms, {
    //     onDelete: 'CASCADE',
    // })
    // hotel: Hotel;

    // @Column()
    // hotelId: number;

    // @OneToMany(() => Booking, (booking) => booking.room)
    // bookings: Booking[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}