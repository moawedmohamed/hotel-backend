import { Room } from "src/modules/rooms/rooms.entity";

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
    reservationId: number | string;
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
    context: Record<string, any>;
}

export interface DashboardStats {
    // --- إحصائيات المستخدمين والمنشآت ---
    totalUsers: number;
    totalHotels: number;
    totalRooms: number;
    availableRooms: number;

    occupancyRate: string
    totalReservations: number;
    pendingReservations: number;
    confirmedReservations: number;
    cancelledReservations: number;

    // --- البيانات المالية ---
    totalRevenue: number;
    monthlyRevenue: number;
}


export type RoomGroupedResult = {
    type: string;
    count: string;
    rooms: Room[];
};
export type RoomGroupedResponse = {
    type: string;
    count: number;
    rooms: Room[];
};
export interface PaginationMeta {
    totalItem: number;
    itemCount: number;
    itemsPerPage: number;
    totalPages: number;
    currentPage: number;
}
export interface PaginatedResponse<T> {
    data: T;
    meta: PaginationMeta;
}

export interface PageResult<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface ReportsResult {
    revenueByMonth: { month: string; revenue: number }[];
    topBookedRooms: { roomId: number; title: string; totalBookings: number }[];
    reservationsByStatus: { status: string; count: number }[];
}