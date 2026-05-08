/* eslint-disable prettier/prettier */
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Guest } from './guest.entity';
import { CreateGuestDto } from './dtos/create-guest.dto';
import { UpdateGuestDto } from './dtos/update-guest.dto';

@Injectable()
export class GuestService {
  constructor(
    @InjectRepository(Guest)
    private readonly guestRepo: Repository<Guest>,
  ) { }

  /**
   * Get the guest profile associated with a user
   * If it does not exist, it will be created automatically
   */
  public async getOrCreateProfile(userId: number): Promise<Guest> {
    let guest = await this.guestRepo.findOne({
      where: { userId },
      relations: ['user'],
    });
    if (!guest) {
      guest = this.guestRepo.create({ userId });
      await this.guestRepo.save(guest);
      guest = await this.guestRepo.findOne({
        where: { userId },
        relations: ['user'],
      }) as Guest;
    }
    return guest;
  }

  /**
   * Create a guest profile (if it does not already exist)
   */
  public async createProfile(body: CreateGuestDto, userId?: number,): Promise<Guest> {
    const { email } = body;
    let existing: Guest | null = null
    if (userId) {
      existing = await this.guestRepo.findOne({
        where: { userId },
      });
    }
    if (!existing) {
      existing = await this.guestRepo.findOne({
        where: { email },
      });
    }
    if (existing && userId && !existing.userId) {
      existing.userId = userId;
    }
    if (existing) {
      Object.assign(existing, body);
      return this.guestRepo.save(existing);
    }

    const guest = this.guestRepo.create(body);
    return this.guestRepo.save(guest);
  }

  /**
   * Update the guest profile
   */
  public async updateProfile(userId: number, body: UpdateGuestDto): Promise<Guest> {
    let guest = await this.guestRepo.findOne({
      where: { userId },
    });

    if (!guest) {
      guest = this.guestRepo.create({ userId });
    }

    Object.assign(guest, body);

    return this.guestRepo.save(guest);
  }

  /**
   * Get a guest by ID (for admin use)
   */
  public async getGuestById(guestId: number): Promise<Guest> {
    const guest = await this.guestRepo.findOne({
      where: { id: guestId },
      relations: ['user'],
    });
    if (!guest) throw new NotFoundException('Guest not found');
    return guest;
  }

  /**
   * Get all guests (for admin use)
   */
  public async getAllGuests(): Promise<Guest[]> {
    return this.guestRepo.find({ relations: ['user'] });
  }
}