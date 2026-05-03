/* eslint-disable prettier/prettier */
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { GuestService } from './guest.service';
import { CreateGuestDto } from './dtos/create-guest.dto';
import { UpdateGuestDto } from './dtos/update-guest.dto';
import { AuthGuard } from '../users/guard/auth.guard';
import { AuthRoleGard } from '../users/guard/auth-role.guard';
import { Roles } from '../users/decorators/user.role.decorator';
import { UserId } from '../users/decorators/userId.decorator';
import { UserEnum } from 'src/utils/enums';
import { Guest } from './guest.entity';

@Controller('api/guests')
export class GuestController {
  constructor(private readonly guestService: GuestService) {}

  /**
   * GET /guests/profile
   * Allows the guest to view their profile
   */
  @Get('profile')
  @UseGuards(AuthGuard)
  public async getMyProfile(@UserId() userId: number): Promise<Guest> {
    return this.guestService.getOrCreateProfile(userId);
  }

  /**
   * POST /guests/profile
   * Allows the guest to create their profile
   */
  @Post('profile')
  @UseGuards(AuthGuard)
  public async createProfile(
    @UserId() userId: number,
    @Body() body: CreateGuestDto,
  ): Promise<Guest> {
    return this.guestService.createProfile(userId, body);
  }

  /**
   * PATCH /guests/profile
   * Allows the guest to update their profile
   */
  @Patch('profile')
  @UseGuards(AuthGuard)
  public async updateProfile(
    @UserId() userId: number,
    @Body() body: UpdateGuestDto,
  ): Promise<Guest> {
    return this.guestService.updateProfile(userId, body);
  }

  /**
   * GET /guests
   * Retrieve all guests (admin only)
   */
  @Get()
  @Roles(UserEnum.ADMIN)
  @UseGuards(AuthRoleGard)
  public async getAllGuests(): Promise<Guest[]> {
    return this.guestService.getAllGuests();
  }

  /**
   * GET /guests/:id
   * Retrieve a specific guest by ID (admin only)
   */
  @Get(':id')
  @Roles(UserEnum.ADMIN)
  @UseGuards(AuthRoleGard)
  public async getGuestById(
    @Param('id', ParseIntPipe) guestId: number,
  ): Promise<Guest> {
    return this.guestService.getGuestById(guestId);
  }
}