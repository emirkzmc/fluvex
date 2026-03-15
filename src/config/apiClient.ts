import { API_BASE_URL } from './apiConfig';

/**
 * JWT token'ı localStorage'dan okur.
 */
const getToken = (): string | null => {
    return localStorage.getItem('token');
};

/**
 * JWT token'ı localStorage'a yazar.
 */
export const setToken = (token: string): void => {
    localStorage.setItem('token', token);
};

/**
 * JWT token'ı localStorage'dan siler.
 */
export const removeToken = (): void => {
    localStorage.removeItem('token');
};

/**
 * API isteği atar ve response'u parse eder.
 * Token varsa Authorization header'ına ekler.
 */
async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
    };

    const token = getToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
        const errorBody = await res.json().catch(() => ({}));
        const message = errorBody?.error?.message || `Request failed with status ${res.status}`;

        // Token expired or invalid — clear and redirect to login
        if (res.status === 401) {
            localStorage.removeItem('token');
            if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
                window.location.href = '/login';
            }
        }

        throw new Error(message);
    }

    // 204 No Content
    if (res.status === 204) {
        return undefined as T;
    }

    return res.json();
}

export const apiClient = {
    get: <T>(path: string) => request<T>('GET', path),
    post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
    patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
    delete: <T>(path: string, body?: unknown) => request<T>('DELETE', path, body),
};
