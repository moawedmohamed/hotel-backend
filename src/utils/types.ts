/* eslint-disable prettier/prettier */
export type JWTPayloadType = {
    id: number,
    userType: string
}
export interface UserType {
    id: number;
    username: string;
    email: string;
    password: string;
    userType: string;
    isAccountVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export type AuthReturnType = {
    user: UserType,
    accessToken: string,
    refreshToken: string

}

export interface AuthenticatedRequest extends Request {
    user: { id: number, userType: string };
}
export interface IReservationEmailContext {
    userName: string;
    roomType: string;
    checkIn: Date | string;
    checkOut: Date | string;
    totalPrice: number | string;
}

export interface IEmailJobData {
    to: string;
    subject: string;
    template: string;
    context: {
        userName: string;
        roomType: string;
        checkIn: string | Date;
        checkOut: string | Date;
        totalPrice: number;
        [key: string]: any; // للسماح ببيانات إضافية إذا لزم الأمر
    };
}