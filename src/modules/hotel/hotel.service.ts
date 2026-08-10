/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Hotel } from "./hotel.entity";
import { Repository } from "typeorm";
import { CreateHotelDto } from "./dtos/create-hotel.dto";

@Injectable()
export class HotelService {
    constructor(
        @InjectRepository(Hotel)
        private readonly hotelRepo: Repository<Hotel>,
    ) { }
    public async createHotel(body: CreateHotelDto) {
        const {
            name,
            city,
            address,
        } = body
        const existingHotel = await this.hotelRepo.findOne({
            where:
                { name, city, address }
        })
        if (existingHotel) {
            throw new BadRequestException('Hotel already exists');
        }
        const newHotel = this.hotelRepo.create(body);
        return this.hotelRepo.save(newHotel);
    }
    public async getHotels() {
        return this.hotelRepo.find();
    }
    public async getHotel(id: number) {
        return this.hotelRepo.findOne({ where: { id } });
    }
    public async updateHotel(id: number, body: Partial<CreateHotelDto>) {
        const hotel = await this.hotelRepo.findOne({ where: { id } });
        if (!hotel) {
            throw new NotFoundException('Hotel not found');
        }
        const filtered = Object.fromEntries(
            Object.entries(body).filter(([, v]) => v !== undefined),
        );
        Object.assign(hotel, filtered)
        return this.hotelRepo.save(hotel);
    }
    public async deleteHotel(id: number) {
        const hotel = await this.hotelRepo.findOne({ where: { id } });
        if (!hotel) {
            throw new NotFoundException('Hotel not found');
        }
        return this.hotelRepo.remove(hotel);
    }

    // todo get hotel Reviews after create the review module 
}
