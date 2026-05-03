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
import { CreateCheckoutSessionDto } from './dtos/CreateCheckoutSessionDto.dto';
import { CreatePaymentIntentDto } from './dtos/createPaymentIntent.dto';

@UseGuards(AuthGuard)
@Controller('api/payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) { }

  @Post('checkout-session')
  createCheckout(@Body() dto: CreateCheckoutSessionDto) {
    return this.paymentService.createCheckoutSession(dto);
  }

  @Post('payment-intent')
  createIntent(@Body() dto: CreatePaymentIntentDto) {
    return this.paymentService.createPaymentIntent(dto);
  }
}