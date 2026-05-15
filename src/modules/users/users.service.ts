/* eslint-disable prettier/prettier */
import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { RegisterDto } from './dtos/register.dto';
import { User } from './users.entity';
import { AuthReturnType, JWTPayloadType } from 'src/utils/types';
import { InjectRepository } from '@nestjs/typeorm';
import Redis from 'ioredis';
import { LoginDto } from './dtos/login.dto';
import * as crypto from 'crypto';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @Inject('REDIS_CLIENT')
    private readonly redis: Redis,
    private readonly jwtService: JwtService,
    private readonly mailService: MailerService,
  ) { }

  /**
   * Registers a new user in the system.
   * @param body - The registration data containing fullname, email, and password.
   * @returns AuthReturnType - User object along with access and refresh tokens.
   * @throws BadRequestException - If a user with the given email already exists.
   */
  public async register(body: RegisterDto): Promise<AuthReturnType> {
    const { username, email, password } = body;

    const existingUser = await this.userRepo.findOne({ where: { email } });
    if (existingUser) throw new BadRequestException('user is already exist');

    const token = crypto.randomBytes(32).toString('hex');
    const hashedPassword = await this.hashPassword(password);
    let newUser = this.userRepo.create({
      username,
      email,
      password: hashedPassword,
      emailVerificationToken: token,
      emailVerificationExpires: new Date(Date.now() + 1000 * 60 * 60)// 1 hour
    });
    newUser = await this.userRepo.save(newUser);

    const persistedUser = await this.userRepo.findOne({ where: { id: newUser.id } });
    this.logger.debug(
      `verify-email token persisted=${persistedUser?.emailVerificationToken === token} 
      userId=${newUser.id} dbHost=${process.env.DB_HOST} dbName=${process.env.DB_NAME} tokenPrefix=${token.slice(0, 8)}`,
    );

    await this.mailService.sendMail({
      to: newUser.email,
      template: 'verify-email',
      subject: 'Verify your account',
      context: {
        verificationUrl: `http://localhost:5173/auth/verify-email?token=${token}`,
      }
    });

    const payload: JWTPayloadType = {
      id: newUser.id,
      userType: newUser.userType,
    };
    const accessToken = await this.generateJWT(payload);
    const refreshToken = await this.generateRefreshToken(payload);
    await this.storeRefreshToken(newUser.id, refreshToken);
    return { user: newUser, accessToken, refreshToken };
  }

  /**
   * Authenticates a user with email and password.
   * @param loginDto - Object containing email and password.
   * @returns AuthReturnType - User object along with access and refresh tokens.
   * @throws BadRequestException - If user is not found.
   * @throws UnauthorizedException - If password is invalid.
   */
  public async login(loginDto: LoginDto): Promise<AuthReturnType> {
    const { email, password } = loginDto;
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user) {
      throw new BadRequestException('user not found');
    }
    if (!user.isAccountVerified) {
      throw new UnauthorizedException('Please verify your email first');
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('invalid email or password ');
    }
    const payload: JWTPayloadType = {
      id: user.id,
      userType: user.userType,
    };
    const accessToken = await this.generateJWT(payload);
    const refreshToken = await this.generateRefreshToken(payload);
    await this.storeRefreshToken(user.id, refreshToken);
    return { user, accessToken, refreshToken };
  }

  /**
   * Retrieves the profile of a user by their ID.
   * @param userId - The ID of the user to retrieve.
   * @returns User - The user object.
   * @throws BadRequestException - If user is not found.
   */
  public async getProfile(userId: number): Promise<User> {
    console.log(userId)
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new BadRequestException('user not found');
    }
    return user;
  }

  /**
   * Retrieves all users (admin only).
   */
  public async getAllUsers(): Promise<User[]> {
    return this.userRepo.find({ order: { createdAt: 'DESC' } });
  }

  /**
   * Deletes a user by ID (admin only).
   */
  public async deleteUser(userId: number): Promise<{ message: string }> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('user not found');
    await this.userRepo.remove(user);
    await this.redis.del(`refresh_token:${user.id}`);
    return { message: 'User deleted successfully' };
  }

  /**
   * Logs out a user by removing their refresh token from Redis.
   * @param userId - The ID of the user to log out.
   */
  public async logout(userId: number): Promise<void> {
    const keys = await this.redis.keys(`refresh_token:${userId}*`);

    if (keys.length > 0) {
      await this.redis.del(keys);
    }
  }

  /**
   * Refreshes the access token using a valid refresh token.
   * @param userId - The ID of the user requesting a new token.
   * @param refreshToken - The refresh token to validate.
   * @returns Object containing the new access token.
   * @throws UnauthorizedException - If session or refresh token is invalid.
   */
  public async refreshToken(userId: number, refreshToken: string) {
    const storedToken = await this.redis.get(`refresh_token:${userId}`);
    if (!storedToken) {
      throw new UnauthorizedException('No session found');
    }
    if (storedToken !== refreshToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new BadRequestException('user not found');
    }
    const payload: JWTPayloadType = {
      id: user.id,
      userType: user.userType,
    };
    const newAccessToken = await this.generateJWT(payload);
    return {
      accessToken: newAccessToken,
    };
  }

  /**
   * Verifies a user's email by updating their account status.
   * @param userId - The ID of the user to verify.
   */
  public async verifyEmail(token: string): Promise<{ message: string }> {
    const cleanToken = token?.trim();

    console.log('📩 Incoming token:', `"${cleanToken}"`);

    if (!cleanToken) {
      console.log('❌ No token provided');
      throw new BadRequestException('Token is required');
    }

    const user = await this.userRepo
      .createQueryBuilder('user')
      .where('user.emailVerificationToken = :token', { token: cleanToken })
      .getOne();

    console.log('👤 Found user:', user);

    if (!user) {
      console.log('❌ No user found with this token');
      throw new BadRequestException('Invalid or already used token');
    }

    console.log('⏳ Token expires at:', user.emailVerificationExpires);
    console.log('🕒 Current time:', new Date());

    if (!user.emailVerificationExpires) {
      console.log('❌ Token has no expiration (probably already used)');
      throw new BadRequestException('Token already used or invalid');
    }

    if (user.emailVerificationExpires < new Date()) {
      console.log('❌ Token expired');
      throw new BadRequestException('Token expired');
    }

    // ✅ Success case
    user.isAccountVerified = true;
    user.emailVerificationToken = null;
    user.emailVerificationExpires = null;

    await this.userRepo.save(user);

    console.log('✅ Email verified successfully for user:', user.email);

    return {
      message: 'Email verified successfully',
    };
  }
  public async resendVerification(email: string): Promise<void> {
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user) {
      throw new BadRequestException('user not found');
    }
    if (user.isAccountVerified) {
      throw new BadRequestException('Account already verified');
    }
    const token = crypto.randomBytes(32).toString('hex');
    user.emailVerificationToken = token;
    user.emailVerificationExpires = new Date(Date.now() + 1000 * 60 * 60); // 1 hour
    await this.userRepo.save(user);

    await this.mailService.sendMail({
      to: user.email,
      subject: 'Verify your account',
      text: `Click here: http://localhost:5173/auth/verify-email?token=${token}`,
    });
  }
  // public async updateProfile(userId: number, body: RegisterDto): Promise<User> {
  //     const { fullname, email, password } = body;
  //     const hashedPassword = await this.hashPassword(password);

  // }


  public async requestEmailChange(userId: number, newEmail: string, password: string): Promise<void> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('user not found');
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new UnauthorizedException('Invalid password');
    const token = crypto.randomBytes(32).toString('hex');
    user.pendingEmail = newEmail;
    user.emailChangeToken = token;
    user.emailChangeExpires = new Date(Date.now() + 1000 * 60 * 15); // 15 min
    await this.userRepo.save(user);
    await this.mailService.sendMail({
      to: user.email,
      subject: 'Confirm email change',
      text: `Click here: http://localhost:3000/auth/confirm-email-change?token=${token}`,
    });

  }

  public async confirmEmailChange(token: string): Promise<{ message: string }> {
    const user = await this.userRepo.findOne({ where: { emailChangeToken: token } });
    if (!user) throw new NotFoundException('user not found');
    const oldEmail = user.email;
    user.email = user.pendingEmail as string;
    user.pendingEmail = null;
    user.emailChangeToken = null;
    user.emailChangeExpires = null;
    await this.userRepo.save(user);
    await this.mailService.sendMail({
      to: user.email,
      subject: 'Email changed successfully',
      text: `Your email has been updated from ${oldEmail} to this email.`,
    });

    return { message: 'Email updated successfully' };
  }



  public async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('user not found');
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) throw new UnauthorizedException('Invalid password');
    const hashedPassword = await this.hashPassword(newPassword);
    user.password = hashedPassword;
    await this.userRepo.save(user);
    await this.redis.del(`refresh_token:${user.id}`);

  }

  public async requestPasswordReset(email: string): Promise<void> {
    const user = await this.userRepo.findOne({ where: { email } })
    if (!user) throw new NotFoundException('user not found');
    const token = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = token;
    user.passwordResetExpires = new Date(Date.now() + 1000 * 60 * 15); // 15 min
    await this.userRepo.save(user);
    await this.mailService.sendMail({
      to: user.email,
      subject: 'Reset your password',
      text: `Click here to reset your password: http://localhost:3000/auth/reset-password?token=${token}`,
    });

  }

  public async resetPassword(token: string, newPassword: string): Promise<void> {
    const user = await this.userRepo.findOne({ where: { passwordResetToken: token } })
    if (!user) throw new NotFoundException('user not found');
    if (user.passwordResetToken !== token) throw new UnauthorizedException('Invalid token');

    if (!user.passwordResetExpires || user.passwordResetExpires < new Date()) {
      throw new BadRequestException('Token expired');
    }

    const hashPassword = await this.hashPassword(newPassword);
    user.password = hashPassword;
    user.passwordResetToken = null;
    user.passwordResetExpires = null;

    await this.userRepo.save(user);
    await this.redis.del(`refresh_token:${user.id}`);
  }

  /**
   * Hashes a password using bcrypt with salt rounds of 10.
   * @param password - The plain text password to hash.
   * @returns Promise<string> - The hashed password.
   */
  public async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  /**
   * Generates a JWT access token for a user.
   * @param user - The JWT payload containing user ID and userType.
   * @returns Promise<string> - The generated JWT access token.
   */
  public async generateJWT(user: JWTPayloadType): Promise<string> {
    return this.jwtService.signAsync({
      sub: user.id,
      userType: user.userType,
    });
  }
  /**
   * Generates a JWT refresh token for a user.
   * @param user - The JWT payload containing user ID and userType.
   * @returns Promise<string> - The generated refresh token (expires in 7 days).
   */
  public generateRefreshToken(user: JWTPayloadType): Promise<string> {
    return this.jwtService.signAsync(
      {
        sub: user.id,
        userType: user.userType,
      },
      {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: '7d',
      },
    );
  }

  /**
   * Stores a refresh token in Redis with a 7-day expiration.
   * @param userId - The ID of the user to associate with the token.
   * @param token - The refresh token to store.
   */
  public async storeRefreshToken(userId: number, token: string) {
    await this.redis.set(
      `refresh_token:${userId}`,
      token,
      'EX',
      60 * 60 * 24 * 7, //
    );
  }
}
