/* eslint-disable prettier/prettier */
import { MigrationInterface, QueryRunner } from "typeorm";

export class Auto1778619904195 implements MigrationInterface {
    name = 'Auto1778619904195'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "FK_1221b304716c539fde3fb3cb8db"`);
        await queryRunner.query(`CREATE TABLE "reviews" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP(6) NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP(6) NOT NULL DEFAULT now(), "rating" integer NOT NULL, "comment" text NOT NULL, "hotelId" integer NOT NULL, "reservationId" integer NOT NULL, CONSTRAINT "PK_231ae565c273ee700b283f15c1d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_6067e9120f35fc449acc410ec1" ON "reviews" ("reservationId") `);
        await queryRunner.query(`ALTER TABLE "payments" DROP COLUMN "stripeSessionId"`);
        await queryRunner.query(`ALTER TABLE "payments" ADD "stripeSessionId" character varying`);
        await queryRunner.query(`ALTER TABLE "payments" DROP COLUMN "stripeEventId"`);
        await queryRunner.query(`ALTER TABLE "payments" ADD "stripeEventId" character varying`);
        await queryRunner.query(`ALTER TABLE "reviews" ADD CONSTRAINT "FK_a7cc013c66ce20ff12a192c6222" FOREIGN KEY ("hotelId") REFERENCES "hotels"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "reviews" ADD CONSTRAINT "FK_6067e9120f35fc449acc410ec1a" FOREIGN KEY ("reservationId") REFERENCES "reservations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "FK_1221b304716c539fde3fb3cb8db" FOREIGN KEY ("reservationId") REFERENCES "reservations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "FK_1221b304716c539fde3fb3cb8db"`);
        await queryRunner.query(`ALTER TABLE "reviews" DROP CONSTRAINT "FK_6067e9120f35fc449acc410ec1a"`);
        await queryRunner.query(`ALTER TABLE "reviews" DROP CONSTRAINT "FK_a7cc013c66ce20ff12a192c6222"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP COLUMN "stripeEventId"`);
        await queryRunner.query(`ALTER TABLE "payments" ADD "stripeEventId" text`);
        await queryRunner.query(`ALTER TABLE "payments" DROP COLUMN "stripeSessionId"`);
        await queryRunner.query(`ALTER TABLE "payments" ADD "stripeSessionId" text`);
        await queryRunner.query(`DROP INDEX "public"."IDX_6067e9120f35fc449acc410ec1"`);
        await queryRunner.query(`DROP TABLE "reviews"`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "FK_1221b304716c539fde3fb3cb8db" FOREIGN KEY ("reservationId") REFERENCES "reservations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
