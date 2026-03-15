import { useState } from 'react';
import { useTaskStore } from '../stores/taskStore';
import type { Task } from '../types';

interface UseTaskFormParams {
    onSuccess?: () => void;
}

interface UseTaskFormReturn {

    title: string;
    description: string;
    assignedTo: string[];
    loading: boolean;


    setTitle: (title: string) => void;
    setDescription: (description: string) => void;
    setAssignedTo: (assignedTo: string[]) => void;
    handleMemberToggle: (memberId: string) => void;
    handleSubmit: (e: React.FormEvent, teamId: string, userId: string) => Promise<void>;
    handleUpdate: (e: React.FormEvent, task: Task) => Promise<void>;
    resetForm: () => void;
    loadTaskData: (task: Task) => void;
}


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
            const finalAssignedTo = assignedTo.length > 0 ? assignedTo : [userId];
            await createTask(teamId, title.trim(), description.trim() || undefined, finalAssignedTo, userId);
            resetForm();
            onSuccess?.();
        } catch {
            // Error handled by store
        }
    };

    const handleUpdate = async (e: React.FormEvent, task: Task) => {
        e.preventDefault();

        if (!task || !title.trim()) return;

        try {
            await updateTask(task.id, title.trim(), description.trim() || undefined);

            if (assignedTo.length > 0) {
                await assignTask(task.id, assignedTo);
            }

            resetForm();
            onSuccess?.();
        } catch {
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
