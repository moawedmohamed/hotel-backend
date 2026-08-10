/* eslint-disable prettier/prettier */
/// <reference types="node" />
/// <reference types="jest" />
import * as fs from 'fs';
import { join } from 'path';
import Handlebars from 'handlebars';

function renderTemplate(templateFileName: string, context: Record<string, any>) {
    const templatePath = join(__dirname, 'templates', templateFileName);
    const source = fs.readFileSync(templatePath, 'utf8');
    const template = Handlebars.compile(source, { strict: true });
    return template(context);
}

describe('mail templates', () => {
    it('renders reservation-confirmation.hbs', () => {
        const html = renderTemplate('reservation-confirmation.hbs', {
            reservationId: 123,
            userName: 'Test User',
            roomType: 'Deluxe',
            checkIn: '2026-04-26',
            checkOut: '2026-04-28',
            totalPrice: 199.99,
        });

        expect(html).toContain('Reservation Confirmed');
        expect(html).toContain('Test User');
        expect(html).toContain('#123');
    });

    it('renders checkin-reminder.hbs', () => {
        const html = renderTemplate('checkin-reminder.hbs', {
            userName: 'Test User',
            checkIn: '2026-04-26',
        });

        expect(html).toContain('Check-in Tomorrow');
        expect(html).toContain('Test User');
        expect(html).toContain('2026-04-26');
    });

    it('renders verification.hbs', () => {
        const html = renderTemplate('verification.hbs', {
            verificationUrl: 'https://example.com/verify?token=abc',
        });

        expect(html).toContain('Email Verification');
        expect(html).toMatch(
            /https:\/\/example\.com\/verify\?token(?:=|&#x3D;)abc/,
        );
    });
});

