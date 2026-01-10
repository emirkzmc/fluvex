import { useState } from 'react';
import { useTaskStore } from '../stores/taskStore';
import type { Task } from '../types';

interface UseTaskFormParams {
    onSuccess?: () => void;
}

interface UseTaskFormReturn {
    // Form state
    title: string;
    description: string;
    assignedTo: string[];
    loading: boolean;

    // Form actions
    setTitle: (title: string) => void;
    setDescription: (description: string) => void;
    setAssignedTo: (assignedTo: string[]) => void;
    handleMemberToggle: (memberId: string) => void;
    handleSubmit: (e: React.FormEvent, teamId: string, userId: string) => Promise<void>;
    handleUpdate: (e: React.FormEvent, task: Task) => Promise<void>;
    resetForm: () => void;
    loadTaskData: (task: Task) => void;
}

/**
 * Custom hook to manage task form state and operations
 * Extracts business logic from CreateTaskModal and TaskEditModal to follow SRP
 * Eliminates code duplication between the two modals
 */
export const useTaskForm = ({ onSuccess }: UseTaskFormParams = {}): UseTaskFormReturn => {
    const { createTask, updateTask, assignTask, loading } = useTaskStore();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [assignedTo, setAssignedTo] = useState<string[]>([]);

    const handleMemberToggle = (memberId: string) => {
        setAssignedTo(prev =>
            prev.includes(memberId)
                ? prev.filter(id => id !== memberId)
                : [...prev, memberId]
        );
    };

    const handleSubmit = async (e: React.FormEvent, teamId: string, userId: string) => {
        e.preventDefault();

        if (!teamId || !title.trim() || !userId) return;

        try {
            // If no one is assigned, assign to current user
            const finalAssignedTo = assignedTo.length > 0 ? assignedTo : [userId];
            await createTask(teamId, title.trim(), description.trim() || undefined, finalAssignedTo, userId);
            resetForm();
            onSuccess?.();
        } catch (error) {
            // Error handled by store
        }
    };

    const handleUpdate = async (e: React.FormEvent, task: Task) => {
        e.preventDefault();

        if (!task || !title.trim()) return;

        try {
            // Update task title and description
            await updateTask(task.id, title.trim(), description.trim() || undefined);

            // Update assignees if changed
            if (assignedTo.length > 0) {
                await assignTask(task.id, assignedTo);
            }

            resetForm();
            onSuccess?.();
        } catch (error) {
            // Error handled by store
        }
    };

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setAssignedTo([]);
    };

    const loadTaskData = (task: Task) => {
        setTitle(task.title);
        setDescription(task.description || '');
        setAssignedTo(task.assignedTo || []);
    };

    return {
        title,
        description,
        assignedTo,
        loading,
        setTitle,
        setDescription,
        setAssignedTo,
        handleMemberToggle,
        handleSubmit,
        handleUpdate,
        resetForm,
        loadTaskData,
    };
};
