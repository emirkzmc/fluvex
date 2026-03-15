import { useState } from 'react';
import {
    useSensor,
    useSensors,
    PointerSensor,
    KeyboardSensor,
    type DragStartEvent,
    type DragEndEvent
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable';
import type { Task } from '../types';

interface UseKanbanDragDropProps {
    tasks: Task[];
    currentTeamId: string | undefined;
    updateTaskOrders: (tasks: { id: string; order: number; status: 'todo' | 'inProgress' | 'done' }[]) => Promise<void>;
}

export const useKanbanDragDrop = ({ tasks, currentTeamId, updateTaskOrders }: UseKanbanDragDropProps) => {
    const [activeTask, setActiveTask] = useState<Task | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8
            }
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates
        })
    );

    const handleDragStart = (event: DragStartEvent) => {
        const task = tasks.find((t: Task) => t.id === event.active.id);
        setActiveTask(task || null);
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;

        if (!over || !currentTeamId) {
            setActiveTask(null);
            return;
        }

        const activeId = active.id as string;
        const overId = over.id as string;

        const activeTask = tasks.find(t => t.id === activeId);
        if (!activeTask) {
            setActiveTask(null);
            return;
        }

        let newStatus: 'todo' | 'inProgress' | 'done' = activeTask.status;
        const isOverColumn = ['todo', 'inProgress', 'done'].includes(overId);

        if (isOverColumn) {
            newStatus = overId as 'todo' | 'inProgress' | 'done';
        } else {
            const overTask = tasks.find(t => t.id === overId);
            if (overTask) {
                newStatus = overTask.status;
            }
        }

        const getSortedTasks = (status: string) => {
            return tasks
                .filter(t => t.status === status)
                .sort((a, b) => a.order - b.order);
        };

        const tasksToUpdate: { id: string; order: number; status: 'todo' | 'inProgress' | 'done' }[] = [];

        if (activeTask.status === newStatus) {
            if (activeId === overId) {
                setActiveTask(null);
                return;
            }

            const currentColumnTasks = getSortedTasks(activeTask.status);
            const oldIndex = currentColumnTasks.findIndex(t => t.id === activeId);
            const newIndex = isOverColumn
                ? currentColumnTasks.length 
                : currentColumnTasks.findIndex(t => t.id === overId);

            if (oldIndex !== newIndex && oldIndex !== -1 && newIndex !== -1) {
                const reorderedTasks = arrayMove(currentColumnTasks, oldIndex, newIndex);
                reorderedTasks.forEach((t, index) => {
                    if (t.order !== index || t.id === activeId) {
                        tasksToUpdate.push({
                            id: t.id,
                            order: index,
                            status: t.status
                        });
                    }
                });
            }
        }
        else {
            const sourceColumnTasks = getSortedTasks(activeTask.status);
            const destColumnTasks = getSortedTasks(newStatus);
            const filteredSource = sourceColumnTasks.filter(t => t.id !== activeId);

            let insertIndex = destColumnTasks.length; 
            if (!isOverColumn) {
                const overIndex = destColumnTasks.findIndex(t => t.id === overId);
                if (overIndex !== -1) {
                    insertIndex = overIndex;
                }
            }

            const newDestTasks = [
                ...destColumnTasks.slice(0, insertIndex),
                { ...activeTask, status: newStatus },
                ...destColumnTasks.slice(insertIndex)
            ];

            filteredSource.forEach((t, index) => {
                if (t.order !== index) {
                    tasksToUpdate.push({ id: t.id, order: index, status: t.status });
                }
            });

            newDestTasks.forEach((t, index) => {
                if (t.id === activeId || t.order !== index) {
                    tasksToUpdate.push({ id: t.id, order: index, status: newStatus });
                }
            });
        }

        if (tasksToUpdate.length > 0) {
            await updateTaskOrders(tasksToUpdate);
        }

        setActiveTask(null);
    };

    return {
        sensors,
        activeTask,
        handleDragStart,
        handleDragEnd
    };
};
