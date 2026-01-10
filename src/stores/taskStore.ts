import { create } from 'zustand';
import { FirebaseTaskRepository } from '../repositories/firebase/FirebaseTaskRepository';
import type { ITaskRepository } from '../repositories/interfaces/ITaskRepository';
import type { Task, TaskLock } from '../types';
import { FirebaseTaskLockRepository } from '../repositories/firebase/FirebaseTaskLockRepository';
import type { ITaskLockRepository } from '../repositories/interfaces/ITaskLockRepository';
import toast from 'react-hot-toast';

interface TaskState {
    tasks: Task[];
    loading: boolean;
    error: string | null;
    currentTeamId: string | null;

    createTask: (teamId: string, title: string, description?: string, assignedTo?: string[], createdBy?: string) => Promise<void>;
    updateTask: (taskId: string, title: string, description?: string) => Promise<void>;
    updateTaskStatus: (teamId: string, taskId: string, status: 'todo' | 'inProgress' | 'done') => Promise<void>;
    assignTask: (taskId: string, userIds: string[]) => Promise<void>;
    deleteTask: (teamId: string, taskId: string) => Promise<void>;
    subscribeToTasks: (teamId: string) => () => void;
    updateTaskOrders: (tasks: { id: string; order: number; status: 'todo' | 'inProgress' | 'done' }[]) => Promise<void>;
    clearTasks: () => void;

    lockTask: (taskId: string, userId: string) => Promise<boolean>;
    unlockTask: (taskId: string, userId: string) => Promise<void>;
    checkLock: (taskId: string) => Promise<TaskLock | null>;
}


const taskRepository: ITaskRepository = new FirebaseTaskRepository();
const lockRepository: ITaskLockRepository = new FirebaseTaskLockRepository();

export const useTaskStore = create<TaskState>((set, get) => ({
    tasks: [],
    loading: false,
    error: null,
    currentTeamId: null,

    createTask: async (teamId: string, title: string, description?: string, assignedTo?: string[], createdBy?: string) => {
        set({ loading: true, error: null });

        try {
            await taskRepository.createTask(teamId, title, description || '', assignedTo || [], createdBy || '');
            toast.success('Task created successfully!');
        } catch (error: any) {
            const errorMessage = error.message || 'Failed to create task';
            set({ error: errorMessage });
            toast.error(errorMessage);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    updateTask: async (taskId: string, title: string, description?: string) => {
        set({ loading: true, error: null });

        try {
            await taskRepository.updateTask(taskId, title, description || '');
            toast.success('Task updated successfully!');
        } catch (error: any) {
            const errorMessage = error.message || 'Failed to update task';
            set({ error: errorMessage });
            toast.error(errorMessage);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    assignTask: async (taskId: string, userIds: string[]) => {
        set({ loading: true, error: null });

        try {
            await taskRepository.assignTask(taskId, userIds);
            toast.success('Task assigned successfully!');
        } catch (error: any) {
            const errorMessage = error.message || 'Failed to assign task';
            set({ error: errorMessage });
            toast.error(errorMessage);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    updateTaskStatus: async (_teamId: string, taskId: string, status: 'todo' | 'inProgress' | 'done') => {
        set({ loading: true, error: null });

        try {
            await taskRepository.updateTaskStatus(_teamId, taskId, status);
        } catch (error: any) {
            const errorMessage = error.message || 'Failed to update task';
            set({ error: errorMessage });
            toast.error(errorMessage);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    deleteTask: async (_teamId: string, taskId: string) => {
        set({ loading: true, error: null });

        try {
            await taskRepository.deleteTask(_teamId, taskId);
            toast.success('Task deleted successfully!');
        } catch (error: any) {
            const errorMessage = error.message || 'Failed to delete task';
            set({ error: errorMessage });
            toast.error(errorMessage);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    subscribeToTasks: (teamId: string): (() => void) => {
        const currentTeamId = get().currentTeamId;
        if (currentTeamId !== teamId) {
            set({ tasks: [], currentTeamId: teamId });
        }

        return taskRepository.subscribeToTasks(
            teamId,
            (tasks) => {
                set({ tasks, currentTeamId: teamId });
            },
            (error) => {
                console.error('Error in tasks snapshot:', error);
            }
        );
    },

    updateTaskOrders: async (tasksToUpdate: { id: string; order: number; status: 'todo' | 'inProgress' | 'done' }[]) => {
        // Optimistic update
        set(state => {
            const newTasks = state.tasks.map(t => {
                const update = tasksToUpdate.find(u => u.id === t.id);
                if (update) {
                    return { ...t, order: update.order, status: update.status };
                }
                return t;
            });
            // Re-sort just to be sure locally, though UI might handle it via props
            newTasks.sort((a, b) => (a.order || 0) - (b.order || 0));
            return { tasks: newTasks };
        });

        try {
            await taskRepository.updateTaskOrders(tasksToUpdate);
        } catch (error: any) {
            const errorMessage = error.message || 'Failed to reorder tasks';
            set({ error: errorMessage });
            toast.error(errorMessage);
        }
    },

    clearTasks: () => {
        set({ tasks: [], currentTeamId: null });
    },

    lockTask: async (taskId: string, userId: string): Promise<boolean> => {
        try {
            return await lockRepository.acquireLock(taskId, userId);
        } catch (error) {
            console.error('Failed to acquire lock:', error);
            return false;
        }
    },

    unlockTask: async (taskId: string, userId: string): Promise<void> => {
        try {
            await lockRepository.releaseLock(taskId, userId);
        } catch (error) {
            console.error('Failed to release lock:', error);
        }
    },

    checkLock: async (taskId: string): Promise<TaskLock | null> => {
        try {
            return await lockRepository.checkLock(taskId);
        } catch (error) {
            console.error('Failed to check lock:', error);
            return null;
        }
    }
}));
