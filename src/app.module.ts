/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { GuestModule } from './modules/guest/guest.module';
import { UsersModule } from './modules/users/users.module';
import { RedisModule } from './redis/redis.module';
import { MailModule } from './mail/mail.module';

@Module({
  imports: [
     UsersModule,
    GuestModule,
    RedisModule,
    MailModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
