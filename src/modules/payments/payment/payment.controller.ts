/* eslint-disable prettier/prettier */
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { CreatePaymentDto } from '../dtos/create-payment.dto';
import { RefundPaymentDto } from '../dtos/refund-payment.dto';
import { AuthGuard } from '../../users/guard/auth.guard';
import { AuthRoleGard } from '../../users/guard/auth-role.guard';
import { Roles } from '../../users/decorators/user.role.decorator';
import { UserId } from '../../users/decorators/userId.decorator';
import { UserEnum } from 'src/utils/enums';
import { Payment } from './payment.entity';

@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  /**
   * Creates a new payment for a reservation.
   */
  @Post()
  @UseGuards(AuthGuard)
  public async createPayment(
    @UserId() userId: number,
    @Body() body: CreatePaymentDto,
  ): Promise<Payment> {
    return this.paymentService.createPayment(userId, body);
  }

  /**
   * Retrieves all payments of the authenticated user.
   */
  @Get('my-payments')
  @UseGuards(AuthGuard)
  public async getMyPayments(@UserId() userId: number): Promise<Payment[]> {
    return this.paymentService.getMyPayments(userId);
  }

  /**
   * Retrieves the status of a specific payment.
   */
  @Get(':id/status')
  @UseGuards(AuthGuard)
  public async getPaymentStatus(
    @Param('id', ParseIntPipe) paymentId: number,
    @UserId() userId: number,
  ): Promise<Payment> {
    return this.paymentService.getPaymentStatus(paymentId, userId);
  }

  /**
   * Refunds a completed payment and cancels the reservation.
   */
  @Post(':id/refund')
  @UseGuards(AuthGuard)
  public async refundPayment(
    @Param('id', ParseIntPipe) paymentId: number,
    @UserId() userId: number,
    @Body() body: RefundPaymentDto,
  ): Promise<Payment> {
    return this.paymentService.refundPayment(paymentId, userId, body);
  }

  /**
   * Retrieves all payments. Accessible by admin only.
   */
  @Get()
  @Roles(UserEnum.ADMIN)
  @UseGuards(AuthRoleGard)
  public async getAllPayments(): Promise<Payment[]> {
    return this.paymentService.getAllPayments();
  }
}