import { Global, Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import Stripe from 'stripe';

export const STRIPE_CLIENT = 'STRIPE_CLIENT';

@Global()
@Module({
    imports:[ConfigModule],
    providers:[{
        provide: STRIPE_CLIENT,
        useFactory:(config:ConfigService):Stripe.Stripe=>{
            const apiKey= config.getOrThrow<string>('STRIPE_SECRET_KEY')
            return new Stripe(apiKey,{
                apiVersion: '2026-04-22.dahlia',
                typescript: true
            })
        },
        inject:[ConfigService]
    }],
  exports: [STRIPE_CLIENT],

})
export class StripeModule{}