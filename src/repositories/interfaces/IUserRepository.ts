import type { User } from '../../types';

export interface IUserRepository {
    /**
     * Find a user by their email address
     */
    findByEmail(email: string): Promise<User | null>;

    /**
     * Get a user by their ID
     */
    getById(id: string): Promise<User | null>;

    /**
     * Get multiple users by their IDs
     */
    getByIds(ids: string[]): Promise<User[]>;
}
