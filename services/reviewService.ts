import { apiFetch } from './api';

export interface SubmitReviewRequest {
    property_id: number;
    booking_id: number;
    rating: number;
    comment: string;
}

export interface ReviewResponse {
    status: string;
    message: string;
    data: {
        id: number;
        user_id: number;
        property_id: number;
        booking_id: number;
        rating: number;
        comment: string;
        status: string;
        property?: any;
    };
}

export interface UserReview {
    id: number;
    property_id: number;
    property_name: string;
    location: string;
    property_image: string;
    rating: number;
    comment: string;
    date: string;
}

export interface UserReviewsResponse {
    status: string;
    data: UserReview[];
}

export const reviewService = {
    submitReview: async (request: SubmitReviewRequest, token: string | null): Promise<ReviewResponse> => {
        return apiFetch<ReviewResponse>('/reviews', {
            method: 'POST',
            body: JSON.stringify(request),
            headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });
    },
    getUserReviews: async (token: string | null): Promise<UserReviewsResponse> => {
        return apiFetch<UserReviewsResponse>('/user/reviews', {
            method: 'GET',
            headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });
    },
};
