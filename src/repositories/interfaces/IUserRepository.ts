import type { User } from '../../types';

export interface IUserRepository {

    findByEmail(email: string): Promise<User | null>;
    getById(id: string): Promise<User | null>;
    getByIds(ids: string[]): Promise<User[]>;
}
