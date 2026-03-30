import { apiFetch } from './api';

export interface WishlistItem {
    id: number;
    name: string;
    count_label: string;
    thumbnail: string;
}

export interface WishlistResponse {
    status: string;
    data: WishlistItem[];
}

export const wishlistService = {
    getWishlists: async (token?: string | null): Promise<WishlistResponse> => {
        return await apiFetch<WishlistResponse>('/wishlists', {
            method: 'GET',
            headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });
    },

    createWishlist: async (name: string, token?: string | null): Promise<any> => {
        return await apiFetch<any>('/wishlists', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({ name }),
        });
    },

    getWishlistHotels: async (id: string | number, token?: string | null): Promise<any> => {
        return await apiFetch<any>(`/wishlists/${id}/hotels`, {
            method: 'GET',
            headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });
    },

    addHotelToWishlist: async (wishlistId: string | number, propertyId: string | number, token?: string | null): Promise<any> => {
        return await apiFetch<any>(`/wishlists/${wishlistId}/hotels`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({ property_id: propertyId }),
        });
    }
};
