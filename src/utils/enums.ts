/* eslint-disable prettier/prettier */
export enum UserEnum {
  ADMIN = 'admin',
  USER = 'normal_user',
}
export enum RoomType {
  SINGLE = 'single',
  DOUBLE = 'double',
  SUITE = 'suite',
}


export enum ReservationStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

export enum PaymentMethod {
  CREDIT_CARD = 'credit_card',
  CASH = 'cash',
}

export enum PaymentStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  REFUNDED = 'refunded',
  FAILED = 'failed',
}

export enum ReviewerType {
  USER = 'USER',
  GUEST = 'GUEST',
}

export enum ReportRange {
  WEEK = 'week',
  MONTH = 'month',
  YEAR = 'year',
}