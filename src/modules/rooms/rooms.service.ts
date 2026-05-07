/* eslint-disable prettier/prettier */
import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { CreateRoomDto } from "./dtos/create-room.dto";
import { Room } from "./rooms.entity";
import { Repository } from "typeorm";
import Redis from "ioredis";
import { InjectRepository } from "@nestjs/typeorm";
import { UpdateRoomDto } from "./dtos/update-room.dto";
import { PaginatedResponse, RoomGroupedResponse } from "src/utils/types";
import { RoomFilterDto } from "./dtos/room-filter.dto";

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
    public async getRooms(filterDto: RoomFilterDto): Promise<PaginatedResponse<RoomGroupedResponse[]>> {
        const {
            page = 1,
            limit = 10,
            minPrice,
            maxPrice,
            categories,
            amenities,
            checkIn,
            checkOut,
        } = filterDto;
        const query = this.roomRepo.createQueryBuilder("room");
        if (minPrice !== undefined) {
            query.andWhere("room.price >= :minPrice", { minPrice });
        }

        if (maxPrice !== undefined) {
            query.andWhere("room.price <= :maxPrice", { maxPrice });
        }
        if (checkIn && checkOut && checkIn < checkOut) {
            query.andWhere(
                `NOT EXISTS(
                SELECT r."roomId" from reservations r
                WHERE r."checkIn" <= :checkOut
                AND r."checkOut" >= :checkIn
                )`, { checkIn, checkOut }
            )
        }
        if(categories?.length){
            query.andWhere(`room.type IN (:...categories)`,{
                categories,
            })
        }
        if (amenities?.length) {
            query.andWhere(
                `room.amenities @> :amenities`,
                { amenities: JSON.stringify(amenities) }
            );
        }
        const cacheKey = [
            "rooms",
            page,
            limit,
            minPrice ?? "any",
            maxPrice ?? "any",
            categories?.sort().join(",") ?? "all",
            amenities?.sort().join(",") ?? "all",
            checkIn ?? "any",
            checkOut ?? "any",
        ].join(":");
        const cached = await this.redis.get(cacheKey);
        if (cached) {
            console.log('first')
            return JSON.parse(cached) as PaginatedResponse<RoomGroupedResponse[]>;

        }
        const skip = (page - 1) * limit;
        query.skip(skip).take(limit);

        const [rooms, total] = await query.getManyAndCount();
        const groupedMap = new Map<string, Room[]>()
        for (const room of rooms) {
            if (!groupedMap.has(room.type)) {
                groupedMap.set(room.type, []);

            }
            groupedMap.get(room.type)!.push(room);

        }
        const grouped: RoomGroupedResponse[] = Array.from(groupedMap.entries()).map(
            ([type, rooms]) => {
                return {
                    type,
                    count: rooms.length,
                    rooms,
                };

            }
        )
        const response = {
            data: grouped,
            meta: {
                totalItem: total,
                itemCount: rooms.length,
                groupedCount: grouped.length,
                itemsPerPage: limit,
                totalPages: Math.ceil(total / limit),
                currentPage: page,

            }
        };
        await this.redis.set(
            cacheKey,
            JSON.stringify(response),
            "EX",
            this.roomsCacheTtlSeconds,
        );

        return response;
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
