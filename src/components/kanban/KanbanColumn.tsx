import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import TaskCard from './TaskCard';
import type { Task, User, TeamMember } from '../../types';

interface KanbanColumnProps {
    id: string;
    title: string;
    tasks: Task[];
    status: 'todo' | 'inProgress' | 'done';
    onEditTask?: (task: Task) => void;
    userMap?: Record<string, User>;
    taskNumberMap?: Record<string, number>;
    teamMembers?: TeamMember[];
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({
    id,
    title,
    tasks,
    status,
    onEditTask,
    userMap = {},
    taskNumberMap = {},
    teamMembers = []
}) => {
    const { setNodeRef, isOver } = useDroppable({ id });

    return (
        <div className={`flex-1 bg-gray-50 border border-gray-200 rounded-lg flex flex-col h-full max-h-full transition-colors duration-200 ${isOver ? 'bg-gray-100 border-gray-300 border-dashed' : ''}`}>
            <h2 className="p-4 text-sm font-bold text-gray-900 border-b border-gray-200 text-center shrink-0 tracking-wide">
                {title} <span className="text-gray-500 font-medium">({tasks.length})</span>
            </h2>

            <div
                ref={setNodeRef}
                className={`flex-1 p-4 overflow-y-auto min-h-0 custom-scrollbar transition-all duration-200 ${isOver ? 'ring-2 ring-inset ring-gray-300 rounded-b-lg' : ''}`}
            >
                {tasks.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm gap-2">
                        <svg className="w-8 h-8 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        <p>Drop tasks here</p>
                    </div>
                ) : (
                    <SortableContext
                        items={tasks.map(t => t.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        {tasks.map((task) => {
                            const assigneeIds = task.assignedTo || [];
                            const assignees = assigneeIds.map(id => {
                                const u = userMap[id];
                                return u ? { name: u.displayName || 'Unknown' } : null;
                            }).filter((u): u is { name: string } => u !== null);

                            const taskNumber = taskNumberMap[task.id] || 0;

                            const firstAssigneeId = assigneeIds[0];
                            const userRole = firstAssigneeId
                                ? teamMembers.find(m => m.userId === firstAssigneeId)?.role
                                : undefined;

                            return (
                                <TaskCard
                                    key={task.id}
                                    id={task.id}
                                    taskId={`Task #${taskNumber}`}
                                    title={task.title}
                                    description={task.description}
                                    assignees={assignees}
                                    userRole={userRole}
                                    status={status}
                                    onEdit={onEditTask ? () => onEditTask(task) : undefined}
                                />
                            );
                        })}
                    </SortableContext>
                )}
            </div>
        </div>
    );
};

export default KanbanColumn;
