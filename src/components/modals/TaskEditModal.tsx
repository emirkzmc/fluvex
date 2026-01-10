import React, { useState, useEffect } from 'react';
import { useTaskStore } from '../../stores/taskStore';
import { useAuthStore } from '../../stores/authStore';
import { useTeamStore } from '../../stores/teamStore';

import { useTeamMembers } from '../../hooks/useTeamMembers';
import Button from '../Button';
import Input from '../Input';
import AssigneeSelector from '../AssigneeSelector';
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
    const { members } = useTeamMembers(); // Use new hook

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [assignedTo, setAssignedTo] = useState<string[]>([]);

    // Lock state
    const [isLocked, setIsLocked] = useState(false);

    useEffect(() => {
        let mounted = true;

        const acquireLock = async () => {
            if (!task || !user || !isOpen) return;

            // 1. Check if already locked by someone else
            const existingLock = await checkLock(task.id);
            if (existingLock && existingLock.userId !== user.uid && new Date(existingLock.expiresAt) > new Date()) {
                if (mounted) {
                    setIsLocked(true);
                }
                return;
            }

            // 2. Try to acquire lock
            const success = await lockTask(task.id, user.uid);
            if (mounted) {
                if (!success) {
                    setIsLocked(true);
                } else {
                    setIsLocked(false);
                }
            }
        };

        if (isOpen && task) {
            acquireLock();
        }

        return () => {
            mounted = false;
            if (task && user && !isLocked) {
                unlockTask(task.id, user.uid);
            }
        };
    }, [isOpen, task, user, members]);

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

            // Update assignment if changed
            const currentAssigned = task.assignedTo || [];
            const assignedChanged =
                assignedTo.length !== currentAssigned.length ||
                assignedTo.some(id => !currentAssigned.includes(id));

            if (assignedChanged) {
                await assignTask(task.id, assignedTo);
            }

            // Release lock before closing
            if (user) {
                await unlockTask(task.id, user.uid);
            }
            onClose();
        } catch (error) {
            // Error handled by store
        }
    };

    const handleDelete = async () => {
        if (!task || !currentTeam) return;

        if (!window.confirm('Are you sure you want to delete this task?')) {
            return;
        }

        try {
            await deleteTask(currentTeam.id, task.id);

            // Release lock
            if (user) {
                await unlockTask(task.id, user.uid);
            }
            onClose();
            if (onDelete) onDelete();
        } catch (error) {
            // Error handled by store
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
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
                            onClick={handleDelete}
                            disabled={loading}
                            className="flex-1 bg-red-50 border-red-300 text-red-700 hover:bg-red-100"
                        >
                            Delete
                        </Button>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => {
                                if (task && user && !isLocked) {
                                    unlockTask(task.id, user.uid);
                                }
                                onClose();
                            }}
                            disabled={loading}
                            className="flex-1"
                        >
                            Cancel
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
        </div>
    );
};

export default TaskEditModal;

