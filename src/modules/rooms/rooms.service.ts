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
    private readonly roomsCacheKey = 'rooms:grouped';
    private readonly roomsCacheTtlSeconds = 300;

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
        const saved = await this.roomRepo.save(newRoom);
        await this.redis.del(this.roomsCacheKey);
        return saved;
    }
    public async getRooms() {
        type RoomGroupedResult = {
            type: string;
            count: string;
            rooms: Room[];
        };
        type RoomGroupedResponse = {
            type: string;
            count: number;
            rooms: Room[];
        };
        const cached = await this.redis.get(this.roomsCacheKey);
        if (cached) {
            // JSON.parse returns `any`; cast to the expected cached shape to satisfy eslint/no-unsafe-return.
            const parsed = JSON.parse(cached) as RoomGroupedResponse[];
            return parsed;
        }

        const results = await this.roomRepo
            .createQueryBuilder('room')
            .select('room.type', 'type')
            .addSelect('COUNT(room.type)', 'count')
            .groupBy('room.type')
            .addSelect('JSON_AGG(room.*)', 'rooms')
            .groupBy('room.type')
            .getRawMany<RoomGroupedResult>();

        const mapped: RoomGroupedResponse[] = results.map((item) => ({
            ...item,
            count: Number.parseInt(item.count, 10),
        }));

        await this.redis.set(
            this.roomsCacheKey,
            JSON.stringify(mapped),
            "EX",
            this.roomsCacheTtlSeconds,
        );

        return mapped;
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
        const saved = await this.roomRepo.save(room);
        await this.redis.del(this.roomsCacheKey);
        return saved;
    }
    public async deleteRoom(id: number, hotelId: number) {
        const room = await this.roomRepo.findOne({ where: { id, hotelId } });
        if (!room) {
            throw new BadRequestException('Room not found');
        }
        const removed = await this.roomRepo.remove(room);
        await this.redis.del(this.roomsCacheKey);
        return removed;
    }

}


// POST   /rooms        → create room
// GET    /rooms        → list rooms
// GET    /rooms/:id    → room details
// PATCH  /rooms/:id    → update room
// DELETE /rooms/:id    → delete room
