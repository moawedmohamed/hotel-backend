/* eslint-disable prettier/prettier */
import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Redis from 'ioredis';

@Module({
    providers: [
        {
            provide: 'REDIS_CLIENT',
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => {
                return new Redis({
                    host: configService.get<string>('REDIS_HOST') || '127.0.0.1',
                    port: configService.get<number>('REDIS_PORT') || 6379,
                })
            }
        }
    ],
    exports: ['REDIS_CLIENT'],
})
export class RedisModule { }