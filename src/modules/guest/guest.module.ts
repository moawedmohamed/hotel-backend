/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Guest } from './guest.entity';
import { GuestController } from './guest.controller';
import { GuestService } from './guest.service';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    // Register Guest entity for TypeORM
    TypeOrmModule.forFeature([Guest]),

    // Configure JWT module asynchronously using environment variables
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '1d' },
      }),
    }),

    // Import UsersModule (required for authentication/authorization logic)
    UsersModule,
  ],

  // Define controller responsible for handling guest-related routes
  controllers: [GuestController],

  // Provide GuestService within this module
  providers: [GuestService],

  // Export GuestService for usage in other modules (e.g., ReservationsModule)
  exports: [GuestService],
})
export class GuestModule {}