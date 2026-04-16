/* eslint-disable prettier/prettier */
import { BadRequestException, Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { Repository } from "typeorm";
import { RegisterDto } from "./dtos/register.dto";
import { User } from "./users.entity";
import { AuthReturnType, JWTPayloadType } from "src/utils/types";
import { InjectRepository } from "@nestjs/typeorm";
import Redis from "ioredis";
import { LoginDto } from "./dtos/login.dto";

@Injectable()
export class UserService {

    constructor(
        @InjectRepository(User)
        @Inject('REDIS_CLIENT')
        private readonly userRepo: Repository<User>,
        private readonly jwtService: JwtService,
        private readonly redis: Redis,
    ) { }

    public async register(body: RegisterDto): Promise<AuthReturnType> {
        const { fullname, email, password } = body;

        const existingUser = await this.userRepo.findOne({ where: { email } });
        if (existingUser) throw new BadRequestException("user is already exist");

        const hashedPassword = await this.hashPassword(password);
        let newUser = this.userRepo.create({
            username: fullname,
            email,
            password: hashedPassword,
        });

        newUser = await this.userRepo.save(newUser);
        const payload: JWTPayloadType = {
            id: newUser.id,
            userType: newUser.userType
        }
        const accessToken = await this.generateJWT(payload)
        const refreshToken = await this.generateRefreshToken(payload)
        await this.storeRefreshToken(newUser.id, refreshToken)
        return { user: newUser, accessToken, refreshToken }
    }


    public async login(loginDto: LoginDto): Promise<AuthReturnType> {
        const { email, password } = loginDto;
        const user = await this.userRepo.findOne({ where: { email } })
        if (!user) {
            throw new BadRequestException("user not found")
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            throw new UnauthorizedException('invalid email or pasword ');
        }
        const payload: JWTPayloadType = {
            id: user.id,
            userType: user.userType
        }
        const accessToken = await this.generateJWT(payload);
        const refreshToken = await this.generateRefreshToken(payload);
        await this.storeRefreshToken(user.id, refreshToken);
        return { user, accessToken, refreshToken };
    }

    public async getProfile(userId: number): Promise<User> {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user) {
            throw new BadRequestException('user not found');
        }
        return user;
    }

    public async logout(userId: number): Promise<void> {
        const keys = await this.redis.keys(`refresh_token:${userId}*`);

        if (keys.length > 0) {
            await this.redis.del(keys);
        }
    }


    public async refreshToken(userId: number, refreshToken: string) {
        const storedToken = await this.redis.get(`refresh_token:${userId}`);
        if (!storedToken) {
            throw new UnauthorizedException('No session found');
        }
        if (storedToken !== refreshToken) {
            throw new UnauthorizedException('Invalid refresh token');
        }

        const user = await this.userRepo.findOne({ where: { id: userId } })
        if (!user) {
            throw new BadRequestException('user not found')
        }
        const payload: JWTPayloadType = {
            id: user.id,
            userType: user.userType,
        };
        const newAccessToken = await this.generateJWT(payload)
        return {
            accessToken: newAccessToken,
        };
    }
    
    public async verifyEmail(userId: number): Promise<void> {
        await this.userRepo.update(userId, { isAccountVerified: true });
    }

    // public async updateProfile(userId: number, body: RegisterDto): Promise<User> {
    //     const { fullname, email, password } = body;
    //     const hashedPassword = await this.hashPassword(password);

    // }




    public async hashPassword(password: string): Promise<string> {
        const salt = await bcrypt.genSalt(10);
        return bcrypt.hash(password, salt);
    }

    public async generateJWT(user: JWTPayloadType): Promise<string> {
        return this.jwtService.signAsync({
            sub: user.id,
            userType: user.userType,
        });
    }
    public generateRefreshToken(user: JWTPayloadType): Promise<string> {
        return this.jwtService.signAsync({
            sub: user.id,
            userType: user.userType,
        },
            {
                secret: process.env.JWT_REFRESH_SECRET,
                expiresIn: '7d'
            }
        );
    }

    public async storeRefreshToken(userId: number, token: string) {
        await this.redis.set(
            `refresh_token:${userId}`,
            token,
            'EX',
            60 * 60 * 24 * 7, // 
        )
    }
}
