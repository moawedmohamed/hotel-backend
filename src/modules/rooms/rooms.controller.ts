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
import {
    ApiBadRequestResponse,
    ApiBearerAuth,
    ApiCreatedResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiQuery,
    ApiTags,
    ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { RoomsService } from './rooms.service';
import { CreateRoomDto } from './dtos/create-room.dto';
import { UpdateRoomDto } from './dtos/update-room.dto';
import { AuthRoleGard } from '../users/guard/auth-role.guard';
import { Roles } from '../users/decorators/user.role.decorator';
import { UserEnum } from 'src/utils/enums';
import { RoomFilterDto } from './dtos/room-filter.dto';
import { RoomResponseDto } from './dtos/room-response.dto';
import { RoomGroupedPaginatedResponseDto } from './dtos/room-grouped-paginated-response.dto';

@ApiTags('Rooms')
@Controller('api/rooms')
export class RoomsController {
    constructor(private readonly roomsService: RoomsService) { }

    @Post()
    @Roles(UserEnum.ADMIN)
    @UseGuards(AuthRoleGard)
    @ApiOperation({ summary: 'Create room', description: 'Creates a new room in a hotel.' })
    @ApiBearerAuth()
    @ApiCreatedResponse({ description: 'Room created successfully.', type: RoomResponseDto })
    @ApiBadRequestResponse({ description: 'Room already exists or invalid data.' })
    @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
    public async createRoom(@Body() body: CreateRoomDto): Promise<RoomResponseDto> {
        const room = await this.roomsService.createRoom(body);
        return RoomResponseDto.fromEntity(room);
    }

    @Get()
    @ApiOperation({ summary: 'List rooms', description: 'Lists rooms with filtering and pagination.' })
    @ApiQuery({ name: 'page', required: false, type: Number })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiQuery({ name: 'minPrice', required: false, type: Number })
    @ApiQuery({ name: 'maxPrice', required: false, type: Number })
    @ApiQuery({ name: 'categories', required: false, type: [String] })
    @ApiQuery({ name: 'amenities', required: false, type: [String] })
    @ApiQuery({ name: 'checkIn', required: false, type: String })
    @ApiQuery({ name: 'checkOut', required: false, type: String })
    @ApiOkResponse({ description: 'Rooms retrieved successfully.', type: RoomGroupedPaginatedResponseDto })
    @ApiBadRequestResponse({ description: 'Invalid filter input.' })
    public async getRooms(@Query() paginationDio: RoomFilterDto): Promise<RoomGroupedPaginatedResponseDto> {
        const result = await this.roomsService.getRooms(paginationDio);
        return {
            data: result.data.map((group) => ({
                type: group.type,
                count: group.count,
                rooms: group.rooms.map((room) => RoomResponseDto.fromEntity(room)),
            })),
            meta: result.meta,
        };
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get room', description: 'Returns room details by ID.' })
    @ApiParam({ name: 'id', type: Number })
    @ApiOkResponse({ description: 'Room retrieved successfully.', type: RoomResponseDto })
    @ApiNotFoundResponse({ description: 'Room not found.' })
    public async getRoom(@Param('id', ParseIntPipe) id: number): Promise<RoomResponseDto | null> {
        const room = await this.roomsService.getRoom(id);
        return room ? RoomResponseDto.fromEntity(room) : null;
    }

    @Patch(':id')
    @Roles(UserEnum.ADMIN)
    @UseGuards(AuthRoleGard)
    @ApiOperation({ summary: 'Update room', description: 'Updates an existing room.' })
    @ApiParam({ name: 'id', type: Number })
    @ApiBearerAuth()
    @ApiOkResponse({ description: 'Room updated successfully.', type: RoomResponseDto })
    @ApiBadRequestResponse({ description: 'Room not found or invalid data.' })
    @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
    public async updateRoom(
        @Param('id', ParseIntPipe) id: number,
        @Body() body: UpdateRoomDto,
    ): Promise<RoomResponseDto> {
        const room = await this.roomsService.updateRoom(id, body);
        return RoomResponseDto.fromEntity(room);
    }

    @Delete(':id')
    @Roles(UserEnum.ADMIN)
    @UseGuards(AuthRoleGard)
    @ApiOperation({ summary: 'Delete room', description: 'Deletes a room by ID.' })
    @ApiParam({ name: 'id', type: Number })
    @ApiQuery({ name: 'hotelId', required: true, type: Number })
    @ApiBearerAuth()
    @ApiOkResponse({ description: 'Room deleted successfully.', type: RoomResponseDto })
    @ApiBadRequestResponse({ description: 'Room not found or invalid hotel ID.' })
    @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
    public async deleteRoom(
        @Param('id', ParseIntPipe) id: number,
        @Query('hotelId', ParseIntPipe) hotelId: number,
    ): Promise<RoomResponseDto> {
        const room = await this.roomsService.deleteRoom(id, hotelId);
        return RoomResponseDto.fromEntity(room);
    }
}
