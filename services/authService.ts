// services/authService.ts
import { apiFetch } from './api';

export interface User {
    id: number;
    name: string;
    avatar: string | null;
    avatar_url: string | null;
    email: string | null;
    role_id: number;
    vendor_id: number | null;
    phone: string | null;
    email_verified_at: string | null;
    is_active: boolean;
    notification_settings: any | null;
    created_at: string;
    updated_at: string;
}

export interface AuthResponse {
    success: boolean;
    message: string;
    user: User;
    token: string;
    profile_complete: boolean;
}

export interface UpdateProfileResponse {
    success: boolean;
    user: User;
    avatar_url: string;
    message: string;
}

export const authService = {
    /**
     * Request OTP for a phone number (POST api/otp/send)
     */
    sendOtp: async (phone: string): Promise<{ success: boolean; message: string; otp: number }> => {
        return apiFetch<{ success: boolean; message: string; otp: number }>('/otp/send', {
            method: 'POST',
            body: JSON.stringify({ phone }),
        });
    },

    /**
     * Verify the OTP and receive user data + token (POST api/otp/verify)
     */
    verifyOtp: async (phone: string, otp: string | number): Promise<AuthResponse> => {
        return apiFetch<AuthResponse>('/otp/verify', {
            method: 'POST',
            body: JSON.stringify({
                phone,
                otp: typeof otp === 'string' ? parseInt(otp) : otp
            }),
        });
    },

    /**
     * Update user profile (POST api/profile/update)
     */
    updateProfile: async (token: string, details: { name?: string; email?: string; phone?: string; avatar?: string }): Promise<UpdateProfileResponse> => {
        let body: any;

        const hasFile = details.avatar && (details.avatar.startsWith('file://') || details.avatar.startsWith('content://') || details.avatar.startsWith('ph://'));
        console.log('[DEBUG] hasFile check:', hasFile, 'Avatar:', details.avatar?.substring(0, 30));

        // Check if there is a file to upload
        if (hasFile) {
            console.log('[DEBUG] Preparing FormData for file upload:', details.avatar);
            const formData = new FormData();
            if (details.name) formData.append('name', details.name);
            if (details.email) formData.append('email', details.email);
            if (details.phone) formData.append('phone', details.phone);

            // Extract filename and clean URI for upload
            const uriParts = details.avatar!.split('/');
            let filename = uriParts[uriParts.length - 1];
            if (filename.includes('?')) filename = filename.split('?')[0];

            // Infer image type from extension or default to jpeg
            const match = /\.(\w+)$/.exec(filename);
            const type = match ? `image/${match[1] === 'jpg' ? 'jpeg' : match[1]}` : `image/jpeg`;

            formData.append('avatar', {
                uri: details.avatar,
                name: filename,
                type: type,
            } as any);

            body = formData;
        } else {
            body = JSON.stringify(details);
        }

        console.log('[DEBUG] Final body type:', typeof body, body instanceof FormData ? 'is FormData' : 'is not FormData');

        return apiFetch<UpdateProfileResponse>('/profile/update', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: body,
        });
    },

    /**
     * Get current user using token
     */
    me: async (token: string): Promise<User> => {
        return apiFetch<User>('/auth/me', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
    },

    /**
     * Delete user account (DELETE api/user-account)
     */
    deleteAccount: async (token: string): Promise<{ success: boolean; message: string }> => {
        return apiFetch<{ success: boolean; message: string }>('/user-account', {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
    }
};
