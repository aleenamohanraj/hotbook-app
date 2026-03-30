import { apiFetch } from './api';

export interface Notification {
    id: string;
    type: string;
    title: string;
    description: string;
    message?: string;
    data: {
        booking_id?: number;
        property_name?: string;
        title: string;
        message: string;
        action_type?: string;
    };
    read_at: string | null;
    is_read: boolean;
    created_at: string;
}

export interface NotificationsResponse {
    status: string;
    data: Notification[];
}

export const notificationService = {
    getNotifications: async (token: string | null): Promise<NotificationsResponse> => {
        return apiFetch<NotificationsResponse>('/user/notifications', {
            method: 'GET',
            headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });
    },
    markAsRead: async (id: string, token: string | null): Promise<{ status: string; message: string }> => {
        return apiFetch<{ status: string; message: string }>(`/user/notifications/${id}/read`, {
            method: 'POST',
            headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });
    },
};
