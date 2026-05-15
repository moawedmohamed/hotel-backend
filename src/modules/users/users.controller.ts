/* eslint-disable prettier/prettier */
import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Query,
    UseGuards,
} from "@nestjs/common";
import { UserService } from "./users.service";
import { LoginDto } from "./dtos/login.dto";
import { AuthReturnType } from "src/utils/types";
import { RegisterDto } from "./dtos/register.dto";
import { UserId } from "./decorators/userId.decorator";
import { User } from "./users.entity";
import { AuthGuard } from "./guard/auth.guard";
import { CurrentUserDecorator } from "./decorators/users.decorator";
import { Throttle } from '@nestjs/throttler';
import { Roles } from "./decorators/user.role.decorator";
import { AuthRoleGard } from "./guard/auth-role.guard";
import { UserEnum } from "src/utils/enums";
@Controller('api/users')
export class UserController {

    constructor(
        private readonly userService: UserService
    ) {
    }

    @Get()
    getHello() {
        return 'OK';
    }

    @Get('admin')
    @Roles(UserEnum.ADMIN)
    @UseGuards(AuthRoleGard)
    public async getAllUsers(): Promise<User[]> {
        return this.userService.getAllUsers();
    }

    @Delete('admin/:id')
    @Roles(UserEnum.ADMIN)
    @UseGuards(AuthRoleGard)
    public async deleteUser(@Param('id', ParseIntPipe) userId: number) {
        return this.userService.deleteUser(userId);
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
    @UseGuards(AuthGuard)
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

    @Get('verify-email')
    async verifyEmail(@Query('token') token: string) {
        await this.userService.verifyEmail(token);

        return {
            message: 'Email verified successfully',
        };
    }
    @Post('forget-password')
    public async forgetPassword(@Body('email') email: string) {
        await this.userService.requestPasswordReset(email);

        return {
            message: 'If this email exists, a password reset email has been sent.'
        };
    }
    @Post('reset-password')
    async resetPassword(
        @Query('token') token: string,
        @Body('newPassword') newPassword: string
    ) {
        await this.userService.resetPassword(token, newPassword);

        return {
            message: 'Password reset successfully.',
        };
    }
    @UseGuards(AuthGuard)
    @Post('change-password')
    public change(
        @CurrentUserDecorator() user: User,
        @Body() body: { oldPassword: string; newPassword: string }
    ) {
        return this.userService.changePassword(
            user.id,
            body.oldPassword,
            body.newPassword
        );
    }
    @Throttle({ default: { limit: 3, ttl: 60 } })
    @Post('resend-verification')
    public async resend(@Body('email') email: string) {
        await this.userService.resendVerification(email);

        return {
            message: 'If this email exists, a verification email has been sent.'
        };
    }
}