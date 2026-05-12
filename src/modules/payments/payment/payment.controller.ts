/* eslint-disable prettier/prettier */
import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { CreateCheckoutSessionDto } from './dtos/CreateCheckoutSessionDto.dto';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';

@Controller('api/payments')
export class PaymentController {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly configService: ConfigService,

  ) { }

  @Post('checkout-session')
  createCheckout(@Body() dto: CreateCheckoutSessionDto) {
    return this.paymentService.createCheckoutSession(dto);
  }
  @Get('status')
  getPaymentStatus(@Query('sessionId') sessionId: string) {
    return this.paymentService.getPaymentStatusBySessionId(sessionId);
  }


  @Get('success')
  async handleSuccess(
    @Query('session_id') sessionId: string,
    @Res() res: Response,
  ) {
    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_BASE_URL');
    const baseUrl = frontendUrl.replace(/\/+$/, '');
    try {
      const { status, reservationId } = await this.paymentService.getPaymentStatusBySessionId(sessionId);
      return res.redirect(
        `${baseUrl}/payments/success?session_id=${sessionId}&reservationId=${reservationId}&status=${status}`,
      );
    } catch (error) {
      console.log(error)
      return res.redirect(`${baseUrl}/payments/failed`);

    }
  }
  @Get('cancel')
  handleCancel(@Res() res: Response) {
    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_BASE_URL');
    const baseUrl = frontendUrl.replace(/\/+$/, '');
    return res.redirect(`${baseUrl}/payments/cancel`);
  }
}
