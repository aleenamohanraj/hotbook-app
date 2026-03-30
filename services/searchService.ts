import { apiFetch } from './api';

export interface SearchHistoryItem {
    id: number;
    name: string;
    type: string;
    icon: string;
}

export interface RecommendationHotel {
    id: number;
    name: string;
    rating: number;
    price: number;
    location: string;
    distance: string;
    image: string;
}

export interface SearchMetaData {
    history: SearchHistoryItem[];
    recent_hotels: any[];
    you_may_also_like: RecommendationHotel[];
}

export interface SearchMetaDataResponse {
    status: string;
    data: SearchMetaData;
}

export interface SearchResult {
    id: number;
    name: string;
    location_area: string;
    address_summary: string;
    distance: string;
    rating: number;
    total_reviews: number;
    price: {
        amount: number;
        original: number;
        currency: string;
        discount_text: string;
    };
    image: string;
    highlights: Array<{ name: string; icon: string }>;
    amenities: Array<{ name: string; icon: string }>;
    badge?: {
        text: string;
        type: string;
    };
    features: Array<{ name: string; icon: string }>;
}

export interface SearchSummary {
    location: string;
    stay_dates: string;
    duration: string;
    total_guests: string;
    guest_details: {
        adults: number;
        children: number;
        infants: number;
        rooms: number;
    };
}

export interface SearchResponse {
    status: string;
    results: {
        current_page: number;
        data: SearchResult[];
        total: number;
        last_page: number;
    };
    summary: SearchSummary;
}

export interface SearchParams {
    location?: string;
    check_in?: string;
    check_out?: string;
    adults?: number;
    children?: number;
    infants?: number;
    rooms?: number;
    rating?: number | null;
    min_price?: number;
    max_price?: number;
    facilities?: string[];
    bedrooms?: string | number | null;
    page?: number;
}

export const searchService = {
    getSearchMetaData: async (token?: string | null, latitude?: number, longitude?: number): Promise<SearchMetaDataResponse> => {
        let endpoint = '/search/meta-data';
        if (latitude && longitude) {
            endpoint += `?latitude=${latitude}&longitude=${longitude}`;
        }
        return apiFetch<SearchMetaDataResponse>(endpoint, {
            method: 'GET',
            headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });
    },

    searchHotels: async (params: SearchParams, token?: string | null): Promise<SearchResponse> => {
        return apiFetch<SearchResponse>('/search', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            },
            body: JSON.stringify(params),
        });
    },

    getRoomsAvailability: async (params: SearchParams, token?: string | null): Promise<any> => {
        let url = `/rooms/availability?location=${encodeURIComponent(params.location || '')}&check_in=${params.check_in}&check_out=${params.check_out}`;

        if (params.rating !== undefined && params.rating !== null) url += `&rating=${params.rating}`;
        if (params.min_price !== undefined) url += `&min_price=${params.min_price}`;
        if (params.max_price !== undefined) url += `&max_price=${params.max_price}`;
        if (params.bedrooms !== undefined && params.bedrooms !== null) url += `&bedrooms=${params.bedrooms}`;

        if (params.facilities && params.facilities.length > 0) {
            params.facilities.forEach((f: string) => {
                url += `&facilities[]=${encodeURIComponent(f)}`;
            });
        }

        return apiFetch<any>(url, {
            method: 'GET',
            headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });
    },
};

