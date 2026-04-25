/* eslint-disable prettier/prettier */
import { Inject, Module, type Type } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { ConfigModule, ConfigService } from '@nestjs/config'
import { UsersModule } from './modules/users/users.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GuestModule } from './modules/guest/guest.module';
import { RedisModule } from './redis/redis.module';
import { MailModule } from './mail/mail.module';
import { HotelModule } from './modules/hotel/hotel.module';
import { RoomsModule } from './modules/rooms/rooms.module';
import { ReservationModule } from './modules/reservations/reservation.module';
import { PaymentModule } from './modules/payments/payment.module';
import { AdminModule } from './modules/admin/admin.module';
import { ExperienceModule } from './modules/experiences/experience.module';
import { BullModule } from '@nestjs/bullmq';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT ?? 5432),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      autoLoadEntities: true,
      synchronize: true,
    }),
    BullModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get('REDIS_HOST') ,
          port: configService.get<number>('REDIS_PORT') || 6379,
        },
        inject: [ConfigService],
      })
    }),

    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60,
          limit: 10,
        },
      ],
    }),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    UsersModule,
    GuestModule,
    RedisModule,
    MailModule,
    HotelModule,
    RoomsModule,
    ReservationModule,
    PaymentModule,
    AdminModule,
    ExperienceModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard as Type<unknown>,

    },
  ],
})
export class AppModule { }
