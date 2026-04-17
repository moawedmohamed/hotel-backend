/* eslint-disable prettier/prettier */
import { MailerService } from "@nestjs-modules/mailer";
import { Injectable } from "@nestjs/common";

@Injectable()
export class MailService {
    constructor(private readonly mailer: MailerService) {

    }
    async sendEmail(to: string, subject: string, text: string) {
        await this.mailer.sendMail({
            to,
            subject,
            text,
        })
    }
}