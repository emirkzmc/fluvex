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

        // Determine destination status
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

        // Helper to get tasks sorted by order for a status
        const getSortedTasks = (status: string) => {
            return tasks
                .filter(t => t.status === status)
                .sort((a, b) => a.order - b.order);
        };

        let tasksToUpdate: { id: string; order: number; status: 'todo' | 'inProgress' | 'done' }[] = [];

        // Scenario 1: Reordering in same column
        if (activeTask.status === newStatus) {
            if (activeId === overId) {
                setActiveTask(null);
                return;
            }

            const currentColumnTasks = getSortedTasks(activeTask.status);
            const oldIndex = currentColumnTasks.findIndex(t => t.id === activeId);
            const newIndex = isOverColumn
                ? currentColumnTasks.length // dropped on column container -> end
                : currentColumnTasks.findIndex(t => t.id === overId);

            if (oldIndex !== newIndex && oldIndex !== -1 && newIndex !== -1) {
                const reorderedTasks = arrayMove(currentColumnTasks, oldIndex, newIndex);
                // Assign new orders
                reorderedTasks.forEach((t, index) => {
                    if (t.order !== index || t.id === activeId) { // Optimized check
                        tasksToUpdate.push({
                            id: t.id,
                            order: index,
                            status: t.status
                        });
                    }
                });
            }
        }
        // Scenario 2: Moving to different column
        else {
            const sourceColumnTasks = getSortedTasks(activeTask.status);
            const destColumnTasks = getSortedTasks(newStatus);

            // Remove from source
            const filteredSource = sourceColumnTasks.filter(t => t.id !== activeId);

            // Add to dest
            let insertIndex = destColumnTasks.length; // Default to end
            if (!isOverColumn) {
                const overIndex = destColumnTasks.findIndex(t => t.id === overId);
                if (overIndex !== -1) {
                    insertIndex = overIndex;
                }
            }

            // Insert active task into destination
            const newDestTasks = [
                ...destColumnTasks.slice(0, insertIndex),
                { ...activeTask, status: newStatus },
                ...destColumnTasks.slice(insertIndex)
            ];

            // Update orders for Source Column (fill gaps)
            filteredSource.forEach((t, index) => {
                if (t.order !== index) {
                    tasksToUpdate.push({ id: t.id, order: index, status: t.status });
                }
            });

            // Update orders for Destination Column
            newDestTasks.forEach((t, index) => {
                // Determine if this task needs update (is the active task OR order changed)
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
