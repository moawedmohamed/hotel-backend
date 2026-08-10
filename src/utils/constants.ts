/* eslint-disable prettier/prettier */
export const CURRENT_TIMESTAMP = 'CURRENT_TIMESTAMP(6)' as const;

export const ReservationJobNames = {
    SEND_CONFIRMATION: 'send-reservation-email',
    SEND_REMINDER: 'send-reminder-email',
} as const;