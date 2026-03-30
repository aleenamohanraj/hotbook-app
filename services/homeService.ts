// services/homeService.ts
import { apiFetch } from './api';

export interface RecentSearch {
    id: number;
    hotel: string | null;
    destination: string;
    check_in: string;
    check_out: string;
    rooms: number;
    adults: number;
    children: number;
    infants?: number;
}

export interface TrendingLocation {
    id: number;
    location: string;
    image: string;
}

export interface NearbyHotel {
    id: number;
    hotel_name: string;
    image: string;
    rating: number;
    distance_label: string;
    price: {
        amount: string | number;
        original: number;
        currency: string;
    };
    address: string;
}

export interface Offer {
    id: number;
    title: string;
    description: string;
}

export interface PromotionalOffer {
    id: number;
    title: string;
    description: string;
    discount_value: string;
    discount_type: string;
    discount_label: string;
    logo: string;
}

export interface OffersResponse {
    status: string;
    message: string;
    count: number;
    data: PromotionalOffer[];
}

export interface DealProperty {
    id: number;
    name: string;
    location: string;
    image: string;
    rating: number;
}

export interface DealPricing {
    original_price: number;
    discounted_price: number;
    currency: string;
}

export interface DealOfTheDay {
    id: number;
    title: string;
    description: string;
    discount_label: string;
    deal_date: string;
    property: DealProperty;
    room_type: string;
    pricing: DealPricing;
}

export interface DealsOfTheDayResponse {
    status: string;
    data: DealOfTheDay[];
    count: number;
}

export interface TrendingBlog {
    id: number | string;
    title: string;
    image: string;
    date: string;
}

export interface ReviewItem {
    user_name: string;
    rating: number;
    comment: string;
    date: string;
}

export interface PropertyDetails {
    id: number;
    images: string[];
    property_name: string;
    property_status: string;
    rating: {
        average: number;
        count: number;
        star_label: string;
    };
    highlights: Array<{ name: string; icon: string }>;
    amanities: Array<{ name: string; icon: string }>;
    review_rating: {
        score: number;
        total_reviews: number;
        items: ReviewItem[];
    };
    location: {
        address: string;
        city: string;
        state: string;
        latitude: number;
        longitude: number;
        map_link: string;
    };
    policies: string[];
    properties_you_may_like: Array<{
        id: number;
        image: string;
        name: string;
        rating: number;
        price: {
            amount: string;
            original: number;
            currency: string;
        };
        location: string;
    }>;
}

export interface PropertyResponse {
    status: string;
    data: PropertyDetails;
}

export interface BlogDetails {
    title: string;
    description: string;
    image: string;
    date: string;
}

export interface BlogResponse {
    success: boolean;
    blog: BlogDetails;
}

export interface HomeData {
    user_location?: {
        lat: string;
        lng: string;
    };
    recent_searches: RecentSearch[];
    trending_locations: TrendingLocation[];
    nearby_hotels: NearbyHotel[];
    offers: Offer[];
    trending_blogs: TrendingBlog[];
}

export interface HomeResponse {
    success: boolean;
    data: HomeData;
}

export const homeService = {
    /**
     * Fetch home dashboard data (GET api/home)
     */
    getHomeData: async (token?: string | null, lat?: number, lng?: number, radius?: number): Promise<HomeResponse> => {
        const headers: any = {};
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        let endpoint = '/home';
        const params: string[] = [];
        if (lat && lng) {
            params.push(`lat=${lat}`);
            params.push(`lng=${lng}`);
            if (radius) {
                params.push(`radius=${radius}`);
            }
        }

        if (params.length > 0) {
            endpoint = `/home?${params.join('&')}`;
        }

        return apiFetch<HomeResponse>(endpoint, {
            method: 'GET',
            headers,
        });
    },

    /**
     * Fetch blog details (GET api/blogs/{id})
     */
    getBlogDetails: async (id: string | number, token?: string | null): Promise<BlogResponse> => {
        const headers: any = {};
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        return apiFetch<BlogResponse>(`/blogs/${id}`, {
            method: 'GET',
            headers,
        });
    },

    /**
     * Fetch property details (GET api/properties/{id})
     */
    getPropertyDetails: async (id: string | number, token?: string | null): Promise<PropertyResponse> => {
        const headers: any = {};
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        return apiFetch<PropertyResponse>(`/properties/${id}`, {
            method: 'GET',
            headers,
        });
    },

    /**
     * Fetch promotional offers (GET api/offers)
     */
    getOffers: async (token?: string | null): Promise<OffersResponse> => {
        const headers: any = {};
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        return apiFetch<OffersResponse>('/offers', {
            method: 'GET',
            headers,
        });
    },

    /**
     * Fetch deals of the day (GET api/deals-of-the-day)
     */
    getDealsOfTheDay: async (token?: string | null): Promise<DealsOfTheDayResponse> => {
        const headers: any = {};
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        return apiFetch<DealsOfTheDayResponse>('/deals-of-the-day', {
            method: 'GET',
            headers,
        });
    },

    getCoupons: async (token?: string | null): Promise<any> => {
        const headers: any = {};
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        return apiFetch<any>('/coupons', {
            method: 'GET',
            headers,
        });
    },
};
