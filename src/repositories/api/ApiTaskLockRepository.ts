import { apiClient } from '../../config/apiClient';
import type { ITaskLockRepository } from '../interfaces/ITaskLockRepository';
import type { TaskLock } from '../../types';

interface ApiResponse<T> {
    data: T;
}

interface ApiTaskLock {
    taskId: string;
    userId: string;
    lockedAt: string;
    expiresAt: string;
}

const mapLock = (l: ApiTaskLock): TaskLock => ({
    taskId: l.taskId,
    userId: l.userId,
    lockedAt: new Date(l.lockedAt),
    expiresAt: new Date(l.expiresAt),
});

export class ApiTaskLockRepository implements ITaskLockRepository {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    async acquireLock(taskId: string, userId: string): Promise<boolean> {
        try {
            const res = await apiClient.post<ApiResponse<{ acquired: boolean }>>(`/task-locks/${taskId}`);
            return res.data.acquired !== false;
        } catch {
            return false;
        }
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    async releaseLock(taskId: string, userId: string): Promise<void> {
        await apiClient.delete(`/task-locks/${taskId}`);
    }

    async checkLock(taskId: string): Promise<TaskLock | null> {
        try {
            const res = await apiClient.get<ApiResponse<ApiTaskLock | null>>(`/task-locks/${taskId}`);
            return res.data ? mapLock(res.data) : null;
        } catch {
            return null;
        }
    }
}
