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
import { HotelResponseDto } from './dtos/hotel-response.dto';
import { MessageResponseDto } from 'src/common/dtos/message-response.dto';

@ApiTags('Hotels')
@Controller('api/hotels')
export class HotelController {
    constructor(private readonly hotelService: HotelService) { }

    @Post()
    @Roles(UserEnum.ADMIN)
    @UseGuards(AuthRoleGard)
    @ApiOperation({ summary: 'Create hotel', description: 'Creates a new hotel. Admin only.' })
    @ApiBearerAuth()
    @ApiCreatedResponse({ description: 'Hotel created.', type: HotelResponseDto })
    @ApiBadRequestResponse({ description: 'Invalid input.' })
    @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
    public async createHotel(@Body() body: CreateHotelDto): Promise<HotelResponseDto> {
        return this.hotelService.createHotel(body);
    }

    @Get()
    @UseGuards(AuthGuard)
    @ApiOperation({ summary: 'List hotels', description: 'Returns all hotels. Requires authentication.' })
    @ApiBearerAuth()
    @ApiOkResponse({ description: 'Hotels retrieved.', type: [HotelResponseDto] })
    @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
    public async getHotels(): Promise<HotelResponseDto[]> {
        return this.hotelService.getHotels();
    }

    @Get(':id')
    @UseGuards(AuthGuard)
    @ApiOperation({ summary: 'Get hotel by ID', description: 'Returns a specific hotel by ID. Requires authentication.' })
    @ApiParam({ name: 'id', type: Number, description: 'Hotel ID.' })
    @ApiBearerAuth()
    @ApiOkResponse({ description: 'Hotel retrieved.', type: HotelResponseDto })
    @ApiNotFoundResponse({ description: 'Hotel not found.' })
    @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
    public async getHotel(@Param('id', ParseIntPipe) id: number): Promise<HotelResponseDto | null> {
        return this.hotelService.getHotel(id);
    }

    @Patch(':id')
    @Roles(UserEnum.ADMIN)
    @UseGuards(AuthRoleGard)
    @ApiOperation({ summary: 'Update hotel', description: 'Updates a hotel. Admin only.' })
    @ApiParam({ name: 'id', type: Number, description: 'Hotel ID.' })
    @ApiBearerAuth()
    @ApiOkResponse({ description: 'Hotel updated.', type: HotelResponseDto })
    @ApiBadRequestResponse({ description: 'Invalid input.' })
    @ApiNotFoundResponse({ description: 'Hotel not found.' })
    @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
    public async updateHotel(
        @Param('id', ParseIntPipe) id: number,
        @Body() body: Partial<CreateHotelDto>,
    ): Promise<HotelResponseDto> {
        return this.hotelService.updateHotel(id, body);
    }

    @Delete(':id')
    @Roles(UserEnum.ADMIN)
    @UseGuards(AuthRoleGard)
    @ApiOperation({ summary: 'Delete hotel', description: 'Deletes a hotel by ID. Admin only.' })
    @ApiParam({ name: 'id', type: Number, description: 'Hotel ID.' })
    @ApiBearerAuth()
    @ApiOkResponse({ description: 'Hotel deleted.' })
    @ApiNotFoundResponse({ description: 'Hotel not found.' })
    @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
    public async deleteHotel(@Param('id', ParseIntPipe) id: number) {
        return this.hotelService.deleteHotel(id);
    }
}
