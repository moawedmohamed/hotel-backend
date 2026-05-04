import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { CreateRoomDto } from "./dtos/create-room.dto";
import { Room } from "./rooms.entity";
import { Repository } from "typeorm";
import Redis from "ioredis";
import { InjectRepository } from "@nestjs/typeorm";
import { UpdateRoomDto } from "./dtos/update-room.dto";
import { PaginatedResponse, PaginationMeta, RoomGroupedResponse, RoomGroupedResult } from "src/utils/types";
import { PaginationDto } from "./dtos/pagination.dto";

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
    public async getRooms(paginationDio: PaginationDto): Promise<PaginatedResponse<RoomGroupedResponse[]>> {
        const { page = 1, limit = 10 } = paginationDio;
        const skip = (page - 1) * limit;
        const cached = await this.redis.get(this.roomsCacheKey);
        if (cached) {
            console.log('first')
            // JSON.parse returns `any`; cast to the expected cached shape to satisfy eslint/no-unsafe-return.
            return JSON.parse(cached) as PaginationMeta<RoomGroupedResponse[]>;
            
        }
        const totalGroupsQuery = await this.roomRepo
            .createQueryBuilder('room')
            .select('COUNT(DISTINCT room.type)', 'count')
            .getRawOne<{ count: string }>();

        const totalItems = Number(totalGroupsQuery?.count);
        const results = await this.roomRepo
            .createQueryBuilder('room')
            .select('room.type', 'type')
            .addSelect('COUNT(room.type)', 'count')
            .groupBy('room.type')
            .addSelect('JSON_AGG(room.*)', 'rooms')
            .groupBy('room.type')
            .skip(skip)
            .take(limit)
            .getRawMany<RoomGroupedResult>();

        const mapped: RoomGroupedResponse[] = results.map((item) => ({
            type: item.type,
            rooms: Array.isArray(item.rooms)
                ? item.rooms
                : JSON.parse(item.rooms as string) as Room[],
            count: Number.parseInt(item.count, 10),
        }));
        const response = {
            data: mapped,
            meta: {
                totalItem: totalItems,
                itemCount: mapped.length,
                itemsPerPage: limit,
                totalPages: Math.ceil(totalItems / limit),
                currentPage: page,

            }
        };
        await this.redis.set(
            this.roomsCacheKey,
            JSON.stringify(response),
            "EX",
            this.roomsCacheTtlSeconds,
        );

        return {
            data: mapped,
            meta: {
                totalItem: totalItems,
                itemCount: mapped.length,
                itemsPerPage: limit,
                totalPages: Math.ceil(totalItems / limit),
                currentPage: page,
            }
        };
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
