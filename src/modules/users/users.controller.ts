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
import {
    ApiBadRequestResponse,
    ApiBearerAuth,
    ApiBody,
    ApiCreatedResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiQuery,
    ApiTags,
    ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { UserService } from "./users.service";
import { LoginDto } from "./dtos/login.dto";
import { RegisterDto } from "./dtos/register.dto";
import { UserId } from "./decorators/userId.decorator";
import { User } from "./users.entity";
import { AuthGuard } from "./guard/auth.guard";
import { CurrentUserDecorator } from "./decorators/users.decorator";
import { Throttle } from '@nestjs/throttler';
import { Roles } from "./decorators/user.role.decorator";
import { AuthRoleGard } from "./guard/auth-role.guard";
import { UserEnum } from "src/utils/enums";
import { AuthResponseDto } from './dtos/auth-response.dto';
import { UserResponseDto } from './dtos/user-response.dto';
import { MessageResponseDto } from 'src/common/dtos/message-response.dto';
import { AccessTokenResponseDto } from 'src/common/dtos/access-token-response.dto';
@Controller('api/users')
@ApiTags('Users')
export class UserController {

    constructor(
        private readonly userService: UserService
    ) {
    }

    @Get()
    @ApiOperation({ summary: 'Health check', description: 'Simple endpoint to confirm the service is running.' })
    @ApiOkResponse({ description: 'Service is healthy.', schema: { type: 'string', example: 'OK' } })
    getHello(): string {
        return 'OK';
    }

    @Get('admin')
    @Roles(UserEnum.ADMIN)
    @UseGuards(AuthRoleGard)
    @ApiOperation({ summary: 'List users (admin)', description: 'Returns all users for admins.' })
    @ApiBearerAuth()
    @ApiOkResponse({ description: 'Users retrieved successfully.', type: [UserResponseDto] })
    @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
    public async getAllUsers(): Promise<UserResponseDto[]> {
        const users = await this.userService.getAllUsers();
        return users.map((user) => UserResponseDto.fromEntity(user));
    }

    @Delete('admin/:id')
    @Roles(UserEnum.ADMIN)
    @UseGuards(AuthRoleGard)
    @ApiOperation({ summary: 'Delete user (admin)', description: 'Deletes a user by ID.' })
    @ApiParam({ name: 'id', type: Number })
    @ApiBearerAuth()
    @ApiOkResponse({ description: 'User deleted successfully.', type: MessageResponseDto })
    @ApiNotFoundResponse({ description: 'User not found.' })
    @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
    public async deleteUser(@Param('id', ParseIntPipe) userId: number): Promise<MessageResponseDto> {
        return this.userService.deleteUser(userId);
    }
    @Post('/register')
    @ApiOperation({ summary: 'Register', description: 'Registers a new user and returns auth tokens.' })
    @ApiCreatedResponse({ description: 'User registered successfully.', type: AuthResponseDto })
    @ApiBadRequestResponse({ description: 'User already exists or invalid input.' })
    public async register(@Body() body: RegisterDto): Promise<AuthResponseDto> {
        const result = await this.userService.register(body);
        return {
            user: UserResponseDto.fromEntity(result.user as User),
            accessToken: result.accessToken,
            refreshToken: result.refreshToken,
        };
    }
    @Post('/login')
    @ApiOperation({ summary: 'Login', description: 'Authenticates a user and returns auth tokens.' })
    @ApiOkResponse({ description: 'Login successful.', type: AuthResponseDto })
    @ApiBadRequestResponse({ description: 'User not found or invalid credentials.' })
    @ApiUnauthorizedResponse({ description: 'Email not verified or password invalid.' })
    public async login(@Body() loginDto: LoginDto): Promise<AuthResponseDto> {
        const result = await this.userService.login(loginDto);
        return {
            user: UserResponseDto.fromEntity(result.user as User),
            accessToken: result.accessToken,
            refreshToken: result.refreshToken,
        };
    }
    @Get('/profile')
    @UseGuards(AuthGuard)
    @ApiOperation({ summary: 'Get profile', description: 'Returns the profile for the authenticated user.' })
    @ApiBearerAuth()
    @ApiOkResponse({ description: 'Profile retrieved successfully.', type: UserResponseDto })
    @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
    public async getProfile(@UserId() userId: number): Promise<UserResponseDto> {
        const user = await this.userService.getProfile(userId);
        return UserResponseDto.fromEntity(user);
    }
    @Post('/logout')
    @ApiOperation({ summary: 'Logout', description: 'Logs out the current user and revokes refresh token.' })
    @ApiBearerAuth()
    @ApiOkResponse({ description: 'Logged out successfully.' })
    @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
    public async logout(@UserId() userId: number): Promise<void> {
        return this.userService.logout(userId);
    }

    @Post('/refresh-token')
    @ApiOperation({ summary: 'Refresh token', description: 'Exchanges a refresh token for a new access token.' })
    @ApiBody({
        schema: {
            type: 'object',
            properties: { refreshToken: { type: 'string', example: '4b0a90c7f9d54669b4b0b20d9ef6e2f7' } },
            required: ['refreshToken'],
        },
    })
    @ApiOkResponse({ description: 'Token refreshed.', type: AccessTokenResponseDto })
    @ApiBadRequestResponse({ description: 'Invalid or expired refresh token.' })
    public async refreshToken(
        @UserId() userId: number,
        @Body('refreshToken') refreshToken: string,
    ): Promise<AccessTokenResponseDto> {
        return this.userService.refreshToken(userId, refreshToken);
    }
    @Post('change-email')
    @UseGuards(AuthGuard)
    @ApiOperation({ summary: 'Change email', description: 'Requests a change of the user email.' })
    @ApiBearerAuth()
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                newEmail: { type: 'string', example: 'new@example.com' },
                password: { type: 'string', example: 'P@ssw0rd123' },
            },
            required: ['newEmail', 'password'],
        },
    })
    @ApiOkResponse({ description: 'Email change requested successfully.' })
    @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
    public async changeEmail(@CurrentUserDecorator() user: User, @Body() body: { newEmail: string, password: string }) {
        const { newEmail, password } = body;
        return this.userService.requestEmailChange(user.id, newEmail, password);
    }
    @Get('confirm-email-change')
    @ApiOperation({ summary: 'Confirm email change', description: 'Confirms an email change request.' })
    @ApiQuery({ name: 'token', type: String, required: true })
    @ApiOkResponse({ description: 'Email changed successfully.', type: MessageResponseDto })
    @ApiBadRequestResponse({ description: 'Invalid or expired token.' })
    confirm(@Query('token') token: string): Promise<MessageResponseDto> {
        return this.userService.confirmEmailChange(token);
    }

    @Get('verify-email')
    @ApiOperation({ summary: 'Verify email', description: 'Verifies an email using a token.' })
    @ApiQuery({ name: 'token', type: String, required: true })
    @ApiOkResponse({ description: 'Email verified successfully.', type: MessageResponseDto })
    @ApiBadRequestResponse({ description: 'Invalid or expired token.' })
    async verifyEmail(@Query('token') token: string): Promise<MessageResponseDto> {
        await this.userService.verifyEmail(token);

        return {
            message: 'Email verified successfully',
        };
    }
    @Post('forget-password')
    @ApiOperation({ summary: 'Forget password', description: 'Sends a password reset email if user exists.' })
    @ApiBody({ schema: { type: 'object', properties: { email: { type: 'string', example: 'user@example.com' } }, required: ['email'] } })
    @ApiOkResponse({ description: 'Password reset email sent.', type: MessageResponseDto })
    @ApiBadRequestResponse({ description: 'User not found.' })
    public async forgetPassword(@Body('email') email: string): Promise<MessageResponseDto> {
        await this.userService.requestPasswordReset(email);

        return {
            message: 'If this email exists, a password reset email has been sent.'
        };
    }
    @Post('reset-password')
    @ApiOperation({ summary: 'Reset password', description: 'Resets the password using a token from the forgot-password email.' })
    @ApiQuery({ name: 'token', type: String, required: true, description: 'Password reset token.' })
    @ApiBody({
        schema: {
            type: 'object',
            properties: { newPassword: { type: 'string', example: 'NewP@ssw0rd123' } },
            required: ['newPassword'],
        },
    })
    @ApiOkResponse({ description: 'Password reset successfully.', type: MessageResponseDto })
    @ApiBadRequestResponse({ description: 'Invalid or expired token.' })
    async resetPassword(
        @Query('token') token: string,
        @Body('newPassword') newPassword: string
    ): Promise<MessageResponseDto> {
        await this.userService.resetPassword(token, newPassword);

        return {
            message: 'Password reset successfully.',
        };
    }
    @UseGuards(AuthGuard)
    @Post('change-password')
    @ApiOperation({ summary: 'Change password', description: 'Changes password for the authenticated user.' })
    @ApiBearerAuth()
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                oldPassword: { type: 'string', example: 'P@ssw0rd123' },
                newPassword: { type: 'string', example: 'NewP@ssw0rd123' },
            },
            required: ['oldPassword', 'newPassword'],
        },
    })
    @ApiOkResponse({ description: 'Password changed successfully.' })
    @ApiUnauthorizedResponse({ description: 'Unauthorized.' })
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
    @ApiOperation({ summary: 'Resend verification', description: 'Resends email verification if needed.' })
    @ApiBody({ schema: { type: 'object', properties: { email: { type: 'string', example: 'user@example.com' } }, required: ['email'] } })
    @ApiOkResponse({ description: 'Verification email sent.', type: MessageResponseDto })
    @ApiBadRequestResponse({ description: 'Account already verified or user not found.' })
    public async resend(@Body('email') email: string): Promise<MessageResponseDto> {
        await this.userService.resendVerification(email);

        return {
            message: 'If this email exists, a verification email has been sent.'
        };
    }
}