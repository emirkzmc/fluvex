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
    const { setNodeRef } = useDroppable({ id });

    return (
        <div className="flex-1 bg-gray-50 border border-black flex flex-col h-full max-h-full">
            <h2 className="p-4 text-sm font-bold text-gray-900 border-b border-black text-center shrink-0">
                {title} ({tasks.length})
            </h2>

            <div
                ref={setNodeRef}
                className="flex-1 p-4 overflow-y-auto min-h-0 custom-scrollbar"
            >
                {tasks.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-gray-400 text-sm">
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
