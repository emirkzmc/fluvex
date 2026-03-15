import { apiClient } from '../../config/apiClient';
import type { IUserRepository } from '../interfaces/IUserRepository';
import type { User } from '../../types';

interface ApiResponse<T> {
    data: T;
}

interface ApiUser {
    id: string;
    email: string;
    displayName: string;
    photoURL?: string | null;
    teamIds: string[];
    createdAt: string;
}

const mapUser = (u: ApiUser): User => ({
    ...u,
    createdAt: new Date(u.createdAt),
});

export class ApiUserRepository implements IUserRepository {
    async findByEmail(email: string): Promise<User | null> {
        const res = await apiClient.get<ApiResponse<ApiUser[]>>(`/users?email=${encodeURIComponent(email)}`);
        const users = res.data;
        return users.length > 0 ? mapUser(users[0]) : null;
    }

    async getById(id: string): Promise<User | null> {
        try {
            const res = await apiClient.get<ApiResponse<ApiUser>>(`/users/${id}`);
            return mapUser(res.data);
        } catch {
            return null;
        }
    }

    async getByIds(ids: string[]): Promise<User[]> {
        if (ids.length === 0) return [];
        const res = await apiClient.get<ApiResponse<ApiUser[]>>(`/users?ids=${ids.join(',')}`);
        return res.data.map(mapUser);
    }
}
