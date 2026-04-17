/* eslint-disable prettier/prettier */
import { Body, Get, Injectable, Post, Query, UseGuards } from "@nestjs/common";
import { UserService } from "./users.service";
import { LoginDto } from "./dtos/login.dto";
import { AuthReturnType } from "src/utils/types";
import { RegisterDto } from "./dtos/register.dto";
import { UserId } from "./decorators/userId.decorator";
import { User } from "./users.entity";
import { AuthGuard } from "./guard/auth.guard";
import { CurrentUserDecorator } from "./decorators/users.decorator";

@Injectable()
export class userController {

    constructor(
        private readonly userService: UserService
    ) {
    }
    @Post('/register')
    public async register(@Body() body: RegisterDto): Promise<AuthReturnType> {
        return this.userService.register(body);
    }
    @Post('/login')
    public async login(@Body() loginDto: LoginDto): Promise<AuthReturnType> {
        return this.userService.login(loginDto);
    }
    @Get('/profile')
    // @UseGuards(AuthGuard)
    public async getProfile(@UserId() userId: number): Promise<User> {
        return this.userService.getProfile(userId);
    }
    @Post('/logout')
    public async logout(@UserId() userId: number): Promise<void> {
        return this.userService.logout(userId);
    }

    @Post('/refresh-token')
    public async refreshToken(
        @UserId() userId: number,
        @Body('refreshToken') refreshToken: string,
    ): Promise<{ accessToken: string }> {
        return this.userService.refreshToken(userId, refreshToken);
    }
    @Post('change-email')
    @UseGuards(AuthGuard)
    public async changeEmail(@CurrentUserDecorator() user: User, @Body() body: { newEmail: string, password: string }) {
        const { newEmail, password } = body;
        return this.userService.requestEmailChange(user.id, newEmail, password);
    }
    @Get('confirm-email-change')
    confirm(@Query('token') token: string) {
        return this.userService.confirmEmailChange(token);
    }


}