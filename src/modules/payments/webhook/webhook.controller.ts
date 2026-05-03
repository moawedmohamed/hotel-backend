import { ConfigService } from "@nestjs/config";
import { PaymentService } from "../payment/payment.service";
import { Controller, Post, Req } from "@nestjs/common";
import { type Request } from "express";
import Stripe from "stripe";

/* eslint-disable prettier/prettier */
@Controller('api/webhook')
export class WebhookController {
    constructor(
        private readonly paymentsService: PaymentService,
        private readonly configService: ConfigService,
    ) { }
    @Post()
    async handleWebhook(@Req() req: Request & { rawBody: Buffer }) {
        const stripe = new Stripe(this.configService.getOrThrow<string>('STRIPE_SECRET_KEY'));
        const sig = req.headers['stripe-signature'] as string
        const event = stripe.webhooks.constructEvent(
            req.rawBody,
            sig,
            this.configService.getOrThrow<string>('STRIPE_WEBHOOK_SECRET'),
        )
        switch (event.type) {
            case 'checkout.session.completed':
                await this.paymentsService.handleCheckoutSessionCompleted(event.data.object)
                break;
            case 'payment_intent.succeeded':
                await this.paymentsService.handlePaymentIntentSucceeded(event.data.object)
                break;
        }
        return { received: true };

    }
}