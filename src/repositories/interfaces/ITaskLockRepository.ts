import type { TaskLock } from '../../types';

export interface ITaskLockRepository {
    acquireLock(taskId: string, userId: string): Promise<boolean>;
    releaseLock(taskId: string, userId: string): Promise<void>;
    checkLock(taskId: string): Promise<TaskLock | null>;
}
