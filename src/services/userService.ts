import { apiClient } from '../config/apiClient';
import type { User } from '../types';

interface ApiResponse<T> {
    data: T;
}

class UserService {
    async getUser(userId: string): Promise<User | null> {
        try {
            const res = await apiClient.get<ApiResponse<User>>(`/users/${userId}`);
            return {
                ...res.data,
                createdAt: new Date(res.data.createdAt),
            };
        } catch {
            return null;
        }
    }

    async updateUser(userId: string, data: Partial<User>): Promise<void> {
        await apiClient.patch(`/users/${userId}`, data);
    }
}

export const userService = new UserService();
