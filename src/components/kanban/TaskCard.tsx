import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { TeamRole } from '../../types';

interface TaskCardProps {
    id: string;
    taskId: string;
    title: string;
    description?: string;
    assignees?: { name: string }[];
    userRole?: TeamRole;
    status: 'todo' | 'inProgress' | 'done';
    onEdit?: () => void;
}

const TaskCard: React.FC<TaskCardProps> = ({
    id,
    taskId,
    title,
    assignees = [],
    userRole,
    status,
    onEdit
}) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1
    };

    const statusLabels = {
        todo: 'TO DO',
        inProgress: 'IN PROGRESS',
        done: 'DONE'
    };

    const getBorderColor = () => {
        switch (status) {
            case 'todo':
                return '#C9C9C9';
            case 'inProgress':
                return '#000000';
            case 'done':
                return '#07882B';
            default:
                return '#C9C9C9';
        }
    };

    const getRoleDisplay = (role?: TeamRole) => {
        if (!role) return null;

        switch (role) {
            case 'owner':
                return { text: 'Owner', bgColor: 'bg-blue-100', textColor: 'text-blue-800' };
            case 'admin':
                return { text: 'Admin', bgColor: 'bg-purple-100', textColor: 'text-purple-800' };
            case 'member':
                return { text: 'Member', bgColor: 'bg-gray-100', textColor: 'text-gray-800' };
        }
    };

    const roleStyle = getRoleDisplay(userRole);

    return (
        <div
            ref={setNodeRef}
            style={{
                ...style,
                borderColor: getBorderColor()
            }}
            className={`bg-white border-2 rounded-lg p-4 mb-3 transition-all duration-200
                ${isDragging ? 'shadow-lg scale-[1.02]' : 'hover:shadow-md'}
            `}
        >
            <div className="flex justify-between items-start mb-2">
                <span className="text-xs text-gray-500 font-medium">{taskId}</span>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 font-medium">
                        {statusLabels[status]}
                    </span>
                    {onEdit && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onEdit();
                            }}
                            className="text-gray-400 hover:text-gray-700 text-sm p-1 cursor-pointer rounded transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-1"
                            title="Edit task"
                            aria-label={`Edit ${title}`}
                        >
                            <img src="/edit.svg" alt="" aria-hidden="true" className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>

            <div
                {...attributes}
                {...listeners}
                className="cursor-grab active:cursor-grabbing"
            >
                <h3 className="text-base font-bold text-gray-900 mb-3">
                    {title}
                </h3>
            </div>

            <div className="flex items-center gap-2 mt-auto">
                {assignees.length === 1 ? (
                    <>
                        <div className="w-6 h-6 rounded-full bg-gray-800 flex items-center justify-center text-white text-xs font-semibold overflow-hidden">
                            {(assignees[0].name || '?').charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm text-gray-700">{assignees[0].name}</span>
                    </>
                ) : (
                    <div className="flex -space-x-2 overflow-hidden">
                        {assignees.length === 0 ? (
                            <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs text-gray-500 border-2 border-white">
                                ?
                            </div>
                        ) : (
                            <>
                                {assignees.slice(0, 2).map((user, index) => (
                                    <div
                                        key={index}
                                        className="w-6 h-6 rounded-full bg-gray-800 flex items-center justify-center text-white text-xs font-semibold overflow-hidden border-2 border-white"
                                        title={user.name}
                                    >
                                        {(user.name || '?').charAt(0).toUpperCase()}
                                    </div>
                                ))}
                                {assignees.length > 2 && (
                                    <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-600 border-2 border-white">
                                        +{assignees.length - 2}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}

                {assignees.length === 1 && roleStyle && (
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${roleStyle.bgColor} ${roleStyle.textColor}`}>
                        {roleStyle.text}
                    </span>
                )}
            </div>
        </div>
    );
};

export default TaskCard;
