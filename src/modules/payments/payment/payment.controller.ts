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
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { CheckoutSessionResponseDto } from '../dtos/checkout-session-response.dto';
import { PaymentStatusResponseDto } from '../dtos/payment-status-response.dto';

@ApiTags('Payments')
@Controller('api/payments')
export class PaymentController {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly configService: ConfigService,

  ) { }

  @Post('checkout-session')
  @ApiOperation({ summary: 'Create checkout session', description: 'Creates a Stripe checkout session for a reservation.' })
  @ApiCreatedResponse({ description: 'Checkout session created.', type: CheckoutSessionResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid reservation ID.' })
  createCheckout(@Body() dto: CreateCheckoutSessionDto): Promise<CheckoutSessionResponseDto> {
    return this.paymentService.createCheckoutSession(dto);
  }
  @Get('status')
  @ApiOperation({ summary: 'Get payment status', description: 'Returns the payment status for a Stripe session.' })
  @ApiQuery({ name: 'sessionId', type: String, required: true, description: 'Stripe checkout session ID.' })
  @ApiOkResponse({ description: 'Payment status retrieved.', type: PaymentStatusResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid session ID.' })
  getPaymentStatus(@Query('sessionId') sessionId: string): Promise<PaymentStatusResponseDto> {
    return this.paymentService.getPaymentStatusBySessionId(sessionId);
  }


  @Get('success')
  @ApiOperation({ summary: 'Payment success redirect', description: 'Redirects the user to the frontend success page after payment.' })
  @ApiQuery({ name: 'session_id', type: String, required: true, description: 'Stripe checkout session ID.' })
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
  @ApiOperation({ summary: 'Payment cancel redirect', description: 'Redirects the user to the frontend cancel page.' })
  handleCancel(@Res() res: Response) {
    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_BASE_URL');
    const baseUrl = frontendUrl.replace(/\/+$/, '');
    return res.redirect(`${baseUrl}/payments/cancel`);
  }
}
