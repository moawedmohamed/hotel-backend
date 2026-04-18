/* eslint-disable prettier/prettier */
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { Request } from "express";
import { UserEnum } from "src/utils/enums";
import { JWTPayloadType } from "src/utils/types";
import { UserService } from "../users.service";
import { Reflector } from "@nestjs/core";

@Injectable()
export class AuthRoleGard implements CanActivate {
    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
        private readonly reflector: Reflector,
        private readonly userService: UserService
    ) { }
    async canActivate(context: ExecutionContext): Promise<boolean> {

        const roles: UserEnum[] = this.reflector.getAllAndOverride('roles', [
            context.getHandler(),
            context.getClass(),
        ])
        const request: Request = context.switchToHttp().getRequest();
        const [type, token] = request.headers.authorization?.split(' ') ?? [];
        if (!roles || roles.length === 0) return false;

        if (type === 'Bearer' && token) {
            try {
                const payload: JWTPayloadType = await this.jwtService.verifyAsync(token, {
                    secret: this.configService.get<string>('JWT_SECRET'),
                    ignoreExpiration: false,

                })
                const user = await this.userService.getProfile(payload.id);
                if (roles.includes(user.userType as UserEnum)) {

                    request['user'] = payload;
                    return true;
                }
            } catch (error) {
                console.log(error);
                throw new UnauthorizedException();

            }
        } else {
            throw new UnauthorizedException();
        }
        return true;

    }
}