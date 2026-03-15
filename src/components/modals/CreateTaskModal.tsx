import React from 'react';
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

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 m-4">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Create Task</h2>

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
                            onClick={onClose}
                            disabled={loading}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading || !title.trim()}
                            className="flex-1"
                        >
                            {loading ? 'Creating...' : 'Create Task'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateTaskModal;

