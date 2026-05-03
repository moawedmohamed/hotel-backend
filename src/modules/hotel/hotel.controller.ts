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
    UseGuards,
} from '@nestjs/common';
import { HotelService } from './hotel.service';
import { CreateHotelDto } from './dtos/create-hotel.dto';
import { AuthGuard } from '../users/guard/auth.guard';
import { AuthRoleGard } from '../users/guard/auth-role.guard';
import { Roles } from '../users/decorators/user.role.decorator';
import { UserEnum } from 'src/utils/enums';

@Controller('api/hotels')
export class HotelController {
    constructor(private readonly hotelService: HotelService) { }

    @Post()
    @Roles(UserEnum.ADMIN)
    @UseGuards(AuthRoleGard)
    public async createHotel(@Body() body: CreateHotelDto) {
        return this.hotelService.createHotel(body);
    }

    @Get()
    @UseGuards(AuthGuard)
    public async getHotels() {
        return this.hotelService.getHotels();
    }

    @Get(':id')
    @UseGuards(AuthGuard)
    public async getHotel(@Param('id', ParseIntPipe) id: number) {
        return this.hotelService.getHotel(id);
    }

    @Patch(':id')
    @Roles(UserEnum.ADMIN)
    @UseGuards(AuthRoleGard)
    public async updateHotel(
        @Param('id', ParseIntPipe) id: number,
        @Body() body: Partial<CreateHotelDto>,
    ) {
        return this.hotelService.updateHotel(id, body);
    }

    @Delete(':id')
    @Roles(UserEnum.ADMIN)
    @UseGuards(AuthRoleGard)
    public async deleteHotel(@Param('id', ParseIntPipe) id: number) {
        return this.hotelService.deleteHotel(id);
    }
}
