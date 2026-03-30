import { apiFetch, BASE_URL } from './api';

export interface PrepareBookingRequest {
    property_id: number;
    room_id: number;
    check_in: string;
    check_out: string;
    adults: number;
    children: number;
    rooms_count: number;
    has_trip_protection: boolean;
    coupon_code?: string;
}

export interface PrepareBookingResponse {
    status: string;
    message?: string;
    data: {
        property: {
            id: number;
            name: string;
            location: string;
            rating: number;
            total_ratings: number;
            image: string;
        };
        booking_summary: {
            check_in: string;
            check_out: string;
            nights: number;
            guests_label: string;
            rooms_label: string;
        };
        selected_room: {
            id: number;
            name: string;
            meal_option: string;
            cancellation: string;
        };
        rules_and_policies: {
            check_in_time: string;
            check_out_time: string;
            policies: string[];
        };
        price_summary: {
            base_fare: number;
            offer_label: string;
            property_discount: number;
            price_after_property_discount: number;
            nights: number;
            rooms_count: number;
            subtotal: number;
            coupon_applied: {
                code: string;
                title: string;
                discount_label: string;
                discount_amount: number;
            } | null;
            coupon_discount: number;
            trip_protection_price: number;
            taxes_and_fees: number;
            total_amount: number;
            currency: string;
        };
        trip_protection: {
            available: boolean;
            price: number;
            tax_percentage: number;
            benefits: Array<{
                icon: string;
                text: string;
            }>;
        };
        coupon_codes: Array<{
            code: string;
            title: string;
            description: string;
            discount_label: string;
            is_used?: boolean;
        }>;
        guest_info_defaults: {
            first_name: string;
            email: string;
            phone: string;
        };
    };
}

export interface CreateBookingRequest extends PrepareBookingRequest {
    guest: Array<{
        first_name: string;
        last_name: string;
        email: string;
        country: string;
        country_code: string;
        mobile_number: string;
    }>;
}

export interface CreateBookingResponse {
    success: boolean;
    status: string;
    message: string;
    data: {
        id: number;
        user_id: number;
        property_id: number;
        room_id: number;
        total_amount: number;
        status: string;
        payment_status: string;
        property: any;
        room: any;
        guests: Array<{
            id: number;
            first_name: string;
            last_name: string;
            guest_type: string;
        }>;
    };
}

export interface BookingDetailsResponse {
    status: string;
    data: {
        booking_details: {
            id: number;
            booking_number: string;
            check_in: string;
            check_out: string;
            total_amount: number;
            payment_status: string;
            status: string;
            stay_status: string;
            adults_count: number;
            children_count: number;
            rooms_count: number;
        };
        room_details: {
            room_id: number;
            room_type: string;
            description: string;
            property_id: number;
            property_name: string;
            address: string;
            city: string;
            state: string;
            property_image: string;
            rating: number;
        };
        guest_details: Array<{
            first_name: string;
            last_name: string;
            email: string;
            mobile_number: string;
            guest_type: string;
        }>;
    };
}

export interface MyBookingsResponse {
    status: string;
    data: Array<{
        id: number;
        booking_number: string;
        property_name: string;
        location: string;
        property_image: string;
        check_in: string;
        check_out: string;
        check_in_time: string;
        check_out_time: string;
        guests_label: string;
        status: string;
        stay_status: string;
        property_id: number;
    }>;
}

export const bookingService = {
    prepareBooking: async (request: PrepareBookingRequest, token?: string | null): Promise<PrepareBookingResponse> => {
        return apiFetch<PrepareBookingResponse>('/bookings/prepare', {
            method: 'POST',
            body: JSON.stringify(request),
            headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });
    },
    createBooking: async (request: CreateBookingRequest, token?: string | null): Promise<CreateBookingResponse> => {
        return apiFetch<CreateBookingResponse>('/bookings', {
            method: 'POST',
            body: JSON.stringify(request),
            headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });
    },
    getBookingDetails: async (bookingId: string | number, token?: string | null): Promise<BookingDetailsResponse> => {
        return apiFetch<BookingDetailsResponse>(`/bookings/${bookingId}`, {
            method: 'GET',
            headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });
    },
    getMyBookings: async (token?: string | null): Promise<MyBookingsResponse> => {
        return apiFetch<MyBookingsResponse>('/bookings/my-bookings', {
            method: 'GET',
            headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });
    },
    cancelBooking: async (bookingId: string | number, token?: string | null): Promise<{ success: boolean; status: string; message: string; data?: any }> => {
        return apiFetch<{ success: boolean; status: string; message: string; data?: any }>(`/bookings/${bookingId}/cancel`, {
            method: 'POST',
            headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });
    },
    getCompletedBookings: async (token?: string | null): Promise<MyBookingsResponse> => {
        return apiFetch<MyBookingsResponse>('/bookings/completed', {
            method: 'GET',
            headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });
    },
    getInvoiceUrl: (bookingId: string | number): string => {
        return `${BASE_URL}/bookings/${bookingId}/invoice`;
    },
};
