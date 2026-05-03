/* eslint-disable prettier/prettier */
import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Room } from "../rooms/rooms.entity";

@Entity('hotels')
export class Hotel {
    @Index(['name', 'city', 'address'], { unique: true })
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    name!: string;

    @Column({ type: 'text', nullable: true })
    description?: string;

    @Column()
    city!: string;

    @Column()
    country!: string;

    @Column()
    address!: string;

    @Column({ type: 'decimal', precision: 10, scale: 6, nullable: true })
    latitude!: number;

    @Column({ type: 'decimal', precision: 10, scale: 6, nullable: true })
    longitude!: number;

    @Column({ type: 'int', default: 0 })
    stars!: number;

    @Column({ type: 'float', default: 0 })
    rating!: number; // user rating

    @Column({ name: 'isActive', type: 'boolean', default: true })
    isActive!: boolean;

    @Column('json', { nullable: true })
    images!: string[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
    @OneToMany(() => Room, (room) => room.hotel, { cascade: true })
    rooms!: Room[];

}