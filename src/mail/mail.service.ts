/* eslint-disable prettier/prettier */
import { MailerService } from "@nestjs-modules/mailer";
import { InjectQueue } from "@nestjs/bullmq";
import { Injectable } from "@nestjs/common";
import { Queue } from 'bullmq';
import { IReservationEmailContext } from "src/utils/types";

@Injectable()
export class MailService {
    constructor(
        private readonly mailer: MailerService,
        @InjectQueue('email')
        private readonly queue: Queue,
    ) {

    }
    async sendEmail(to: string, subject: string, text: string) {
        await this.mailer.sendMail({
            to,
            subject,
            text,
        })
    }
    async queueReservationEmail(email: string, reservation: IReservationEmailContext) {
        await this.queue.add('send-reservation-email', {
            to: email,
            subject: 'Reservation Confirmed',
            template: './reservation-confirmation',
            context: {
                reservationId: reservation.reservationId,
                userName: reservation.userName,
                roomType: reservation.roomType,
                checkIn: reservation.checkIn,
                checkOut: reservation.checkOut,
                totalPrice: reservation.totalPrice,
            },
        });
    }
    async scheduleReminderEmail(email: string, reservation: IReservationEmailContext) {
        const checkInDate = new Date(reservation.checkIn);
        const reminderDate = new Date(checkInDate);
        reminderDate.setDate(checkInDate.getDate() - 1);
        await this.queue.add('send-reminder-email', {

            to: email,
            subject: 'Reminder: Check-in Tomorrow',
            template: './checkin-reminder',
            context: { userName: reservation.userName, checkIn: reservation.checkIn },

        },
            {
                delay: reminderDate.getTime() - Date.now(),
            }
        )
    }
}
