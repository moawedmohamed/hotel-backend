/* eslint-disable prettier/prettier */
import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Query,
    UseGuards,
} from '@nestjs/common';
import { RoomsService } from './rooms.service';
import { CreateRoomDto } from './dtos/create-room.dto';
import { UpdateRoomDto } from './dtos/update-room.dto';
import { AuthGuard } from '../users/guard/auth.guard';
import { AuthRoleGard } from '../users/guard/auth-role.guard';
import { Roles } from '../users/decorators/user.role.decorator';
import { UserEnum } from 'src/utils/enums';
import { RoomFilterDto } from './dtos/room-filter.dto';

@Controller('api/rooms')
export class RoomsController {
    constructor(private readonly roomsService: RoomsService) { }

    @Post()
    @Roles(UserEnum.ADMIN)
    @UseGuards(AuthRoleGard)
    public async createRoom(@Body() body: CreateRoomDto) {
        return this.roomsService.createRoom(body);
    }

    @Get()
    @UseGuards(AuthGuard)
    public async getRooms(@Query() paginationDio: RoomFilterDto) {
        return this.roomsService.getRooms(paginationDio);
    }

    @Get(':id')
    @UseGuards(AuthGuard)
    public async getRoom(@Param('id', ParseIntPipe) id: number) {
        return this.roomsService.getRoom(id);
    }

    @Patch(':id')
    @Roles(UserEnum.ADMIN)
    @UseGuards(AuthRoleGard)
    public async updateRoom(
        @Param('id', ParseIntPipe) id: number,
        @Body() body: UpdateRoomDto,
    ) {
        return this.roomsService.updateRoom(id, body);
    }

    @Delete(':id')
    @Roles(UserEnum.ADMIN)
    @UseGuards(AuthRoleGard)
    public async deleteRoom(
        @Param('id', ParseIntPipe) id: number,
        @Query('hotelId', ParseIntPipe) hotelId: number,
    ) {
        return this.roomsService.deleteRoom(id, hotelId);
    }
}