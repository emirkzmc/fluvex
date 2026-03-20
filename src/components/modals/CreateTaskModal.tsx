import React, { useEffect } from 'react';
import { useTeamStore } from '../../stores/teamStore';
import { useAuthStore } from '../../stores/authStore';
import { useTeamMembers } from '../../hooks/useTeamMembers';
import { useTaskForm } from '../../hooks/useTaskForm';
import Button from '../Button';
import Input from '../Input';
import AssigneeSelector from '../AssigneeSelector';

interface CreateTaskModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const CreateTaskModal: React.FC<CreateTaskModalProps> = ({ isOpen, onClose }) => {
    const { currentTeam } = useTeamStore();
    const { user } = useAuthStore();
    const { members } = useTeamMembers();

    const {
        title,
        setTitle,
        description,
        setDescription,
        assignedTo,
        handleMemberToggle,
        handleSubmit,
        loading
    } = useTaskForm({ onSuccess: onClose });

    // ESC to close
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !loading) onClose();
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
        }
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isOpen, loading, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn"
            onClick={!loading ? onClose : undefined}
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-task-title"
        >
            <div
                className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 m-4 animate-slideUp"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-4">
                    <h2 id="create-task-title" className="text-2xl font-bold text-gray-800">Create Task</h2>
                    <button
                        onClick={onClose}
                        disabled={loading}
                        className="text-gray-400 hover:text-gray-600 w-8 h-8 flex items-center justify-center rounded-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
                        aria-label="Close"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={(e) => {
                    e.preventDefault();
                    if (currentTeam && user) {
                        handleSubmit(e, currentTeam.id, user.id);
                    } else {
                        console.error('Cannot create task: currentTeam or user is null', { currentTeam, user });
                    }
                }} className="space-y-4">
                    <div>
                        <Input
                            type="text"
                            name="title"
                            placeholder="Task Title *"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            disabled={loading}
                        />
                    </div>

                    <div>
                        <textarea
                            name="description"
                            placeholder="Description (optional)"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            disabled={loading}
                            rows={4}
                            className="w-full px-5 py-3 border-2 border-[#B2B2B2] rounded-[5px] focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-1 focus:border-gray-400 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed resize-none hover:border-gray-400"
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
                            onClick={onClose}
                            disabled={loading}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading || !title.trim()}
                            loading={loading}
                            className="flex-1"
                        >
                            Create Task
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateTaskModal;
