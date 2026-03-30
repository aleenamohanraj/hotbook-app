// services/api.ts

/**
 * Base configuration for API requests to the Laravel backend.
 * Update BASE_URL to your current local IP + Laravel port (typically 8000).
 * Make sure to run your Laravel server with: php artisan serve --host=0.0.0.0
 */
export const BASE_URL = 'https://hotbook.lilacinfotech.com/api';

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${BASE_URL}${endpoint}`;
    const isFormData = !!options.body && (options.body instanceof FormData || (typeof options.body === 'object' && options.body.constructor.name === 'FormData'));
    console.log(`[API] ${options.method || 'GET'} ${url}`, `Type: ${typeof options.body}`, isFormData ? 'Body: [FormData]' : `Body: ${options.body}`);
    const response = await fetch(url, {
        ...options,
        headers: {
            ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
            'Accept': 'application/json',
            ...options.headers,
        },
    });

    const data = await response.json();
    console.log(`[API] Status: ${response.status}`, data);

    if (!response.ok) {
        throw {
            status: response.status,
            message: data?.message || 'An unexpected error occurred',
            data: data,
        };
    }

    return data as T;
}
