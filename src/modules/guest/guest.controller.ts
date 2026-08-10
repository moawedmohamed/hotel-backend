/* eslint-disable prettier/prettier */
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { GuestService } from './guest.service';
import { CreateGuestDto } from './dtos/create-guest.dto';
import { AuthRoleGard } from '../users/guard/auth-role.guard';
import { Roles } from '../users/decorators/user.role.decorator';
import { UserId } from '../users/decorators/userId.decorator';
import { UserEnum } from 'src/utils/enums';
import { Guest } from './guest.entity';
import { OptionalAuthGuard } from '../users/guard/optionalAuthGuard.guard';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { GuestResponseDto } from './dtos/guest-response.dto';

@ApiTags('Guests')
@Controller('api/guests')
export class GuestController {
  constructor(private readonly guestService: GuestService) { }


  /**
   * POST /guests/profile
   * Allows the guest to create their profile
   */
  @UseGuards(OptionalAuthGuard)
  @Post()
  @ApiOperation({ summary: 'Create guest profile', description: 'Creates a guest profile. Supports optional authentication to link to a user account.' })
  @ApiCreatedResponse({ description: 'Guest profile created.', type: GuestResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid input.' })
  public async createProfile(
    @Body() body: CreateGuestDto,
    @UserId() userId?: number,
  ): Promise<Guest> {
    return this.guestService.createProfile(body, userId);
  }

  @Get()
  @Roles(UserEnum.ADMIN)
  @UseGuards(AuthRoleGard)
  @ApiOperation({ summary: 'List all guests (admin)', description: 'Returns all guest profiles. Admin only.' })
  @ApiBearerAuth()
  @ApiOkResponse({ description: 'Guests retrieved.', type: [GuestResponseDto] })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async getAllGuests(): Promise<Guest[]> {
    return this.guestService.getAllGuests();
  }

  @Get(':id')
  @Roles(UserEnum.ADMIN)
  @UseGuards(AuthRoleGard)
  @ApiOperation({ summary: 'Get guest by ID (admin)', description: 'Returns a specific guest profile. Admin only.' })
  @ApiParam({ name: 'id', type: Number, description: 'Guest ID.' })
  @ApiBearerAuth()
  @ApiOkResponse({ description: 'Guest retrieved.', type: GuestResponseDto })
  @ApiNotFoundResponse({ description: 'Guest not found.' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
  public async getGuestById(
    @Param('id', ParseIntPipe) guestId: number,
  ): Promise<Guest> {
    return this.guestService.getGuestById(guestId);
  }
}