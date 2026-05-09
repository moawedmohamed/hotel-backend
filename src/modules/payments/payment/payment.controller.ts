/* eslint-disable prettier/prettier */
import {
  Body,
  Controller,
  Post,
  UseGuards,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { AuthGuard } from '../../users/guard/auth.guard';
import { CreateCheckoutSessionDto } from './dtos/CreateCheckoutSessionDto.dto';

@UseGuards(AuthGuard)
@Controller('api/payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) { }

  @Post('checkout-session')
  createCheckout(@Body() dto: CreateCheckoutSessionDto) {
    return this.paymentService.createCheckoutSession(dto);
  }
}