import React, { useState, useEffect } from 'react';
import { useTaskStore } from '../../stores/taskStore';
import { useAuthStore } from '../../stores/authStore';
import { useTeamStore } from '../../stores/teamStore';

import { useTeamMembers } from '../../hooks/useTeamMembers';
import Button from '../Button';
import Input from '../Input';
import AssigneeSelector from '../AssigneeSelector';
import ConfirmDialog from './ConfirmDialog';
import type { Task } from '../../types';

interface TaskEditModalProps {
    isOpen: boolean;
    onClose: () => void;
    task: Task | null;
    onDelete?: () => void;
}

const TaskEditModal: React.FC<TaskEditModalProps> = ({ isOpen, onClose, task, onDelete }) => {
    const { currentTeam } = useTeamStore();
    const { updateTask, assignTask, deleteTask, loading, lockTask, unlockTask, checkLock } = useTaskStore();
    const { user } = useAuthStore();
    const { members } = useTeamMembers();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [assignedTo, setAssignedTo] = useState<string[]>([]);
    const [isLocked, setIsLocked] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    useEffect(() => {
        let mounted = true;

        const acquireLock = async () => {
            if (!task || !user || !isOpen) return;

            const existingLock = await checkLock(task.id);
            if (existingLock && existingLock.userId !== user.id && new Date(existingLock.expiresAt) > new Date()) {
                if (mounted) setIsLocked(true);
                return;
            }

            const success = await lockTask(task.id, user.id);
            if (mounted) setIsLocked(!success);
        };

        if (isOpen && task) acquireLock();

        return () => {
            mounted = false;
            if (task && user && !isLocked) unlockTask(task.id, user.id);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, task?.id, user?.id]);

    useEffect(() => {
        if (task) {
            setTitle(task.title);
            setDescription(task.description || '');
            setAssignedTo(task.assignedTo || []);
        }
    }, [task]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!task || !title.trim()) return;

        try {
            await updateTask(task.id, title.trim(), description.trim() || undefined);

            const currentAssigned = task.assignedTo || [];
            const assignedChanged =
                assignedTo.length !== currentAssigned.length ||
                assignedTo.some(id => !currentAssigned.includes(id));

            if (assignedChanged) await assignTask(task.id, assignedTo);

            if (user) await unlockTask(task.id, user.id);
            onClose();
        } catch (error) {
            // Error handled by store
            console.error('Task update failed', error);
        }
    };

    const handleDelete = async () => {
        if (!task || !currentTeam) return;

        try {
            await deleteTask(currentTeam.id, task.id);
            if (user) await unlockTask(task.id, user.id);
            setShowDeleteConfirm(false);
            onClose();
            if (onDelete) onDelete();
        } catch (error) {
            // Error handled by store
            console.error('Task deletion failed', error);
        }
    };

    const handleMemberToggle = (memberId: string) => {
        setAssignedTo(prev =>
            prev.includes(memberId)
                ? prev.filter(id => id !== memberId)
                : [...prev, memberId]
        );
    };

    if (!isOpen || !task) return null;

    return (
        <div className="fixed inset-0 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 m-4">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Edit Task</h2>

                {isLocked && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
                        <strong className="font-bold">Task Locked!</strong>
                        <span className="block sm:inline"> This task is currently being edited by another user. You cannot make changes provided.</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <Input
                            type="text"
                            name="title"
                            placeholder="Task Title *"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            disabled={loading || isLocked}
                        />
                    </div>

                    <div>
                        <textarea
                            name="description"
                            placeholder="Description (optional)"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            disabled={loading || isLocked}
                            rows={4}
                            className="w-full px-5 py-3 border-2 border-[#B2B2B2] rounded-[5px] focus:outline-none focus:ring-1 focus:ring-gray-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed resize-none"
                        />
                    </div>

                    {members.length > 0 && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Assign To
                            </label>
                            <AssigneeSelector
                                members={members}
                                selectedIds={assignedTo}
                                onToggle={handleMemberToggle}
                                disabled={loading}
                            />
                        </div>
                    )}

                    <div className="flex gap-3 pt-4">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => {
                                if (task && user && !isLocked) unlockTask(task.id, user.id);
                                onClose();
                            }}
                            disabled={loading}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setShowDeleteConfirm(true)}
                            disabled={loading || isLocked}
                            className="flex-1 bg-red-50 border-red-300 text-red-700 hover:bg-red-100"
                        >
                            Delete
                        </Button>

                        <Button
                            type="submit"
                            disabled={loading || !title.trim() || isLocked}
                            className={`flex-1 ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {loading ? 'Saving...' : 'Save'}
                        </Button>
                    </div>
                </form>
            </div>

            <ConfirmDialog
                isOpen={showDeleteConfirm}
                title="Are you sure?"
                message="Are you sure you want to delete this task? This action cannot be undone."
                confirmLabel="Yes, Delete"
                cancelLabel="Cancel"
                loading={loading}
                onConfirm={handleDelete}
                onCancel={() => setShowDeleteConfirm(false)}
            />
        </div>
    );
};

export default TaskEditModal;
