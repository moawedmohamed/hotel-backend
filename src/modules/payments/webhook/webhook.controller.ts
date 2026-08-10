import { ConfigService } from "@nestjs/config";
import { PaymentService } from "../payment/payment.service";
import { Controller, Inject, Post, Req } from "@nestjs/common";
import { type Request } from "express";
import Stripe from "stripe";
import { ApiExcludeEndpoint, ApiOperation, ApiTags } from '@nestjs/swagger';
/* eslint-disable prettier/prettier */
@ApiTags('Webhooks')
@Controller('api/webhook')
export class WebhookController {
    constructor(
        private readonly paymentsService: PaymentService,
        private readonly configService: ConfigService,
        @Inject('STRIPE_CLIENT') private readonly stripe: Stripe,
    ) { }
    @Post()
    @ApiExcludeEndpoint()
    async handleWebhook(@Req() req: Request & { rawBody: Buffer }) {
        const sig = req.headers['stripe-signature'] as string
        const event = this.stripe.webhooks.constructEvent(
            req.rawBody,
            sig,
            this.configService.getOrThrow<string>('STRIPE_WEBHOOK_SECRET'),
        )
        switch (event.type) {
            case 'checkout.session.completed':
                await this.paymentsService.handleCheckoutSessionCompleted(event.data.object)
                break;
        }
        return { received: true };

    }
}