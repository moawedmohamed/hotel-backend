import { MailerService } from "@nestjs-modules/mailer";
import { OnWorkerEvent, Processor, WorkerHost } from "@nestjs/bullmq";
import { Logger } from "@nestjs/common";
import { Job } from "bullmq";
import { ReservationJobNames } from "src/utils/constants";
import { IEmailJobData } from "src/utils/types";

/* eslint-disable prettier/prettier */
@Processor('email')
export class MailProcessor extends WorkerHost {
    private readonly logger = new Logger(MailProcessor.name);
    constructor(
        private readonly mailer: MailerService,
    ) {
        super()
    }
    async process(job: Job<IEmailJobData, any, string>): Promise<any> {
        const { to, subject, template, context } = job.data;
        this.logger.log(`Processing job ${job.id} - ${job.name} to ${to}`);
        switch (job.name) {
            case ReservationJobNames.SEND_CONFIRMATION:
            case ReservationJobNames.SEND_REMINDER:
                await this.mailer.sendMail({
                    to,
                    subject,
                    template,
                    context,
                })
                this.logger.log(`Email sent successfully to ${to}`);
                break;

            default:
                throw new Error(`Unknown job name: ${job.name}`);
        }

    }
    @OnWorkerEvent('completed')
    onComplete(job: Job) {
        this.logger.log(`Job ${job.id} completed successfully`);
    }
    @OnWorkerEvent('failed')
    onFailed(job: Job, err: Error) {
        this.logger.error(`Job ${job.id} failed: ${err.message}`);
    }

}