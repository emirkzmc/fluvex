import type { Task } from '../../types';

export interface ITaskRepository {
    createTask(teamId: string, title: string, description: string, assignedTo: string[], createdBy: string): Promise<void>;
    updateTask(taskId: string, title: string, description: string): Promise<void>;
    updateTaskStatus(teamId: string, taskId: string, status: 'todo' | 'inProgress' | 'done'): Promise<void>;
    assignTask(taskId: string, userIds: string[]): Promise<void>;
    deleteTask(teamId: string, taskId: string): Promise<void>;
    subscribeToTasks(teamId: string, callback: (tasks: Task[]) => void, onError: (error: Error) => void): () => void;
    updateTaskOrders(tasks: { id: string; order: number; status: 'todo' | 'inProgress' | 'done' }[]): Promise<void>;
}
