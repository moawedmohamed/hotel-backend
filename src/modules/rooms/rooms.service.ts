import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { CreateRoomDto } from "./dtos/create-room.dto";
import { Room } from "./rooms.entity";
import { Repository } from "typeorm";
import Redis from "ioredis";
import { InjectRepository } from "@nestjs/typeorm";
import { UpdateRoomDto } from "./dtos/update-room.dto";

/* eslint-disable prettier/prettier */
@Injectable()
export class RoomsService {
    constructor(
        @InjectRepository(Room)
        private readonly roomRepo: Repository<Room>,
        @Inject('REDIS_CLIENT')
        private readonly redis: Redis,

    ) { }
    public async createRoom(body: CreateRoomDto) {
        const {
            title,
            price,
            capacity,
            roomNumber,
            hotelId,
            type,
            description,
            images,
        } = body;

        const room = await this.roomRepo.findOne({ where: { roomNumber, hotelId } })
        if (room) {
            throw new BadRequestException(
                'Room already exists in this hotel',
            );
        }
        const newRoom = this.roomRepo.create({
            title,
            price,
            capacity,
            roomNumber,
            hotelId,
            type,
            description,
            images,
        });
        return this.roomRepo.save(newRoom);
    }
    public async getRooms() {
        type RoomGroupedResult = {
            type: string;
            count: string;
            rooms: Room[];
        };

        const results = await this.roomRepo
            .createQueryBuilder('room').
            select('room.type', 'type')
            .addSelect('COUNT(room.type)', 'count')
            .groupBy('room.type')
            .addSelect('JSON_AGG(room.*)', 'rooms')
            .groupBy('room.type')
            .getRawMany<RoomGroupedResult>();
        return results.map((item) => ({
            ...item,
            count: Number.parseInt(item.count, 10)
        }));
    }
    public async getRoom(id: number) {
        return this.roomRepo.findOne({ where: { id } });
    }
    public async updateRoom(id: number, body: UpdateRoomDto) {
        const room = await this.roomRepo.findOne({ where: { id } });

        if (!room) {
            throw new BadRequestException('Room not found');
        }
        const filtered = Object.fromEntries(
            Object.entries(body).filter(([, v]) => v !== undefined),
        );
        Object.assign(room, filtered
        )
        return this.roomRepo.save(room);
    }
    public async deleteRoom(id: number, hotelId: number) {
        const room = await this.roomRepo.findOne({ where: { id, hotelId } });
        if (!room) {
            throw new BadRequestException('Room not found');
        }
        return this.roomRepo.remove(room);
    }

}


// POST   /rooms        → create room
// GET    /rooms        → list rooms
// GET    /rooms/:id    → room details
// PATCH  /rooms/:id    → update room
// DELETE /rooms/:id    → delete room