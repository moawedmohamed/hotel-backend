/* eslint-disable prettier/prettier */
import { join } from 'path';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { MailerModule, MailerOptions, TemplateAdapter } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/adapters/handlebars.adapter';
import { MailService } from './mail.service';
import { MailProcessor } from './mail.processor';

const templateAdapter: TemplateAdapter = new HandlebarsAdapter();

const mailerOptions: MailerOptions = {
    transport: {
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    },
    defaults: {
        from: '"Hotel Booking" <noreply@yourhotel.com>',
    },
    template: {
        dir: join(__dirname, 'templates'),
        adapter: templateAdapter,
        options: { strict: true },
    },
};

@Module({
    imports: [
        BullModule.registerQueue({ name: 'email' }),
        MailerModule.forRoot(mailerOptions),
    ],
    providers: [MailService, MailProcessor],
    exports: [MailService],
})
export class MailModule { }
