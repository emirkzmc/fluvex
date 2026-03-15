import { apiClient } from '../../config/apiClient';
import type { ITaskRepository } from '../interfaces/ITaskRepository';
import type { Task } from '../../types';

interface ApiResponse<T> {
    data: T;
}

// Custom event to trigger immediate refetch after mutations
const TASK_REFETCH_EVENT = 'fluvex:tasks:refetch';
const emitRefetch = () => window.dispatchEvent(new Event(TASK_REFETCH_EVENT));

interface ApiTask {
    id: string;
    teamId: string;
    title: string;
    description?: string;
    status: 'todo' | 'inProgress' | 'done';
    order: number;
    assignedTo?: string[];
    createdBy: string;
    priority?: 'low' | 'medium' | 'high';
    dueDate?: string;
    createdAt: string;
    updatedAt: string;
}

const mapTask = (t: ApiTask): Task => ({
    id: t.id,
    teamId: t.teamId,
    title: t.title,
    description: t.description || '',
    status: t.status,
    order: t.order || 0,
    assignedTo: t.assignedTo || [],
    createdBy: t.createdBy,
    priority: t.priority,
    dueDate: t.dueDate ? new Date(t.dueDate) : undefined,
    createdAt: new Date(t.createdAt),
    updatedAt: new Date(t.updatedAt),
});

export class ApiTaskRepository implements ITaskRepository {
    async createTask(teamId: string, title: string, description: string, assignedTo: string[], createdBy: string): Promise<void> {
        await apiClient.post('/tasks', {
            teamId,
            title,
            description,
            assignedTo,
            createdBy,
        });
        emitRefetch();
    }

    async updateTask(taskId: string, title: string, description: string): Promise<void> {
        await apiClient.patch(`/tasks/${taskId}`, { title, description });
        emitRefetch();
    }

    async updateTaskStatus(_teamId: string, taskId: string, status: 'todo' | 'inProgress' | 'done'): Promise<void> {
        await apiClient.patch(`/tasks/${taskId}/status`, { status });
        emitRefetch();
    }

    async assignTask(taskId: string, userIds: string[]): Promise<void> {
        await apiClient.patch(`/tasks/${taskId}/assign`, { userIds });
        emitRefetch();
    }

    async deleteTask(_teamId: string, taskId: string): Promise<void> {
        await apiClient.delete(`/tasks/${taskId}`);
        emitRefetch();
    }

    async updateTaskOrders(tasks: { id: string; order: number; status: 'todo' | 'inProgress' | 'done' }[]): Promise<void> {
        await apiClient.post('/tasks/reorder', { tasks });
    }

    subscribeToTasks(teamId: string, callback: (tasks: Task[]) => void, onError: (error: Error) => void): () => void {
        let active = true;

        const fetchTasks = async () => {
            try {
                const res = await apiClient.get<ApiResponse<ApiTask[]>>(`/tasks?teamId=${teamId}`);
                if (active) {
                    const tasks = res.data.map(mapTask);
                    tasks.sort((a, b) => (a.order || 0) - (b.order || 0));
                    callback(tasks);
                }
            } catch (err) {
                if (active) {
                    onError(err instanceof Error ? err : new Error(err && typeof err === 'object' && 'message' in err ? String(err.message) : 'Failed to fetch tasks'));
                }
            }
        };

        // Immediate fetch on mutation events
        const onRefetch = () => { if (active) fetchTasks(); };
        window.addEventListener(TASK_REFETCH_EVENT, onRefetch);

        fetchTasks();
        const intervalId = setInterval(fetchTasks, 5000);

        return () => {
            active = false;
            clearInterval(intervalId);
            window.removeEventListener(TASK_REFETCH_EVENT, onRefetch);
        };
    }
}
