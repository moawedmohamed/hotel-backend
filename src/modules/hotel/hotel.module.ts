/* eslint-disable prettier/prettier */
import { Module } from "@nestjs/common";
import { HotelController } from "./hotel.controller";
import { HotelService } from "./hotel.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Hotel } from "./hotel.entity";
import { JwtModule } from "@nestjs/jwt";
import { AuthRoleGard } from "../users/guard/auth-role.guard";
import { UsersModule } from "../users/users.module";

@Module({
    imports: [TypeOrmModule.forFeature([Hotel]),
    JwtModule.register({
        secret: process.env.JWT_SECRET,
        signOptions: { expiresIn: '1d' },
    }),
    UsersModule,

    ],
    controllers: [HotelController],
    providers: [HotelService, AuthRoleGard],
})
export class HotelModule { }