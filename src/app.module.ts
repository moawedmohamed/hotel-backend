/* eslint-disable prettier/prettier */
import { Module, type Type } from '@nestjs/common';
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
import { PaymentModule } from './modules/payments/payment/payment.module';
import { AdminModule } from './modules/admin/admin.module';
import { ExperienceModule } from './modules/experiences/experience.module';
import { BullModule } from '@nestjs/bullmq';
import { JwtModule } from '@nestjs/jwt';
import { AuthRoleGard } from './modules/users/guard/auth-role.guard';
import { StripeModule } from './modules/payments/stripe/stripe.module';
import { WebhookModule } from './modules/payments/webhook/webhook.module';
import { ReviewModule } from './modules/reviews/review.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT ?? 5432),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      autoLoadEntities: true,
      synchronize: false,
      logging: true
    }),
    BullModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get<string>('REDIS_HOST'),
          port: configService.get<number>('REDIS_PORT') || 6379,
        },
      })
      ,
      inject: [ConfigService],
    }),
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '1d' },
    }),

    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60,
          limit: 10,
        },
      ],
    }),
    WebhookModule,
    StripeModule,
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
    ReviewModule
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard as Type<unknown>,

    },
    {
      provide: APP_GUARD,
      useClass: AuthRoleGard,
    },
  ],
})
export class AppModule { }
