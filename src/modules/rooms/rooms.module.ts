/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { RoomsController } from './rooms.controller';
import { RoomsService } from './rooms.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Room } from './rooms.entity';
import { RedisModule } from 'src/redis/redis.module';
import { UsersModule } from '../users/users.module';

@Module({
    imports: [TypeOrmModule.forFeature([Room]),
        RedisModule,
        UsersModule
    ],
    controllers: [RoomsController],
    providers: [RoomsService],
})
export class RoomsModule { }