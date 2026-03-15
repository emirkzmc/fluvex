import { apiClient, setToken, removeToken } from '../config/apiClient';
import type { User } from '../types';

interface ApiResponse<T> {
    data: T;
}

interface AuthResult {
    user: User;
    token: string;
}

interface SignUpParams {
    email: string;
    password: string;
    displayName: string;
}

interface SignInParams {
    email: string;
    password: string;
}

class AuthService {
    async signUp({ email, password, displayName }: SignUpParams): Promise<void> {
        try {
            const res = await apiClient.post<ApiResponse<AuthResult>>('/auth/register', {
                email,
                password,
                displayName,
            });
            // Kayıt sonrası token'ı sakla
            setToken(res.data.token);
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Failed to create account');
        }
    }

    async signIn({ email, password }: SignInParams): Promise<void> {
        try {
            const res = await apiClient.post<ApiResponse<AuthResult>>('/auth/login', {
                email,
                password,
            });
            setToken(res.data.token);
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Invalid email or password');
        }
    }

    async signOut(): Promise<void> {
        try {
            await apiClient.post('/auth/logout');
        } catch {
            // Logout hata verse bile token'ı temizle
        }
        removeToken();
    }

    async deleteAccount(): Promise<void> {
        try {
            await apiClient.delete('/auth/me');
            removeToken();
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Failed to delete account');
        }
    }

    /**
     * localStorage'daki token ile mevcut kullanıcı bilgisini alır.
     * Token geçersizse null döner.
     */
    async getCurrentUser(): Promise<User | null> {
        try {
            const res = await apiClient.get<ApiResponse<User>>('/auth/me');
            return {
                ...res.data,
                createdAt: new Date(res.data.createdAt),
            };
        } catch {
            removeToken();
            return null;
        }
    }
}

export const authService = new AuthService();
