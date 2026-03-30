import { apiFetch } from './api';

export interface RoomPricing {
    final_price: number;
    original_price: number;
    is_offer: boolean;
    discount_percentage: string;
    tax_and_fee: number;
    currency: string;
}

export interface RoomAmenity {
    name: string;
    icon: string;
}

export interface Room {
    id: number;
    room_type: string;
    capacity: string;
    bed_info: string;
    amenities: RoomAmenity[];
    cancellation_policy: string;
    payment_method: string;
    pricing: RoomPricing;
    image: string;
    images: string[];
}

export interface PropertyRoomsData {
    property_name: string;
    rooms: Room[];
}

export interface PropertyRoomsResponse {
    status: string;
    data: PropertyRoomsData;
}

export const propertyService = {
    getPropertyRooms: async (propertyId: string, token?: string | null): Promise<PropertyRoomsResponse> => {
        return apiFetch<PropertyRoomsResponse>(`/properties/${propertyId}/rooms`, {
            headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });
    },
};
