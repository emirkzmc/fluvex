import React, { useEffect, useState } from 'react';
import {
    DndContext,
    DragOverlay,
    closestCorners,
} from '@dnd-kit/core';
import { useAuthStore } from '../stores/authStore';
import { useTeamStore } from '../stores/teamStore';
import { useTaskStore } from '../stores/taskStore';
import { useKanbanDragDrop } from '../hooks/useKanbanDragDrop';
import { useUserMap } from '../hooks/useUserMap';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import KanbanColumn from '../components/kanban/KanbanColumn';
import TaskCard from '../components/kanban/TaskCard';
import CreateTaskModal from '../components/modals/CreateTaskModal';
import TaskEditModal from '../components/modals/TaskEditModal';
import type { Task } from '../types';

const BoardPage: React.FC = () => {
    const { user } = useAuthStore();
    const { currentTeam, subscribeToTeams, teams } = useTeamStore();
    const { tasks, subscribeToTasks, updateTaskOrders } = useTaskStore();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);

    const {
        sensors,
        activeTask,
        handleDragStart,
        handleDragEnd
    } = useKanbanDragDrop({
        tasks,
        currentTeamId: currentTeam?.id,
        updateTaskOrders
    });

    // Derive all unique user IDs for fetching
    const userIds = React.useMemo(() => {
        const ids = new Set<string>();
        tasks.forEach((t: Task) => {
            if (t.assignedTo) t.assignedTo.forEach((id: string) => ids.add(id));
            if (t.createdBy) ids.add(t.createdBy);
        });
        return Array.from(ids);
    }, [tasks]);

    const userMap = useUserMap(userIds);

    useEffect(() => {
        if (!user) return;
        const unsubscribeTeams = subscribeToTeams(user.uid);
        return unsubscribeTeams;
    }, [user, subscribeToTeams]);

    useEffect(() => {
        if (!currentTeam) {
            return;
        }
        const unsubscribeTasks = subscribeToTasks(currentTeam.id);
        return unsubscribeTasks;
    }, [currentTeam, subscribeToTasks]);

    // Create task number mapping (sorted by creation date)
    const taskNumberMap = React.useMemo(() => {
        const sortedTasks = [...tasks].sort((a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        const map: Record<string, number> = {};
        sortedTasks.forEach((task, index) => {
            map[task.id] = index + 1;
        });
        return map;
    }, [tasks]);

    const todoTasks = tasks.filter((t: Task) => t.status === 'todo');
    const inProgressTasks = tasks.filter((t: Task) => t.status === 'inProgress');
    const doneTasks = tasks.filter((t: Task) => t.status === 'done');

    const handleEditTask = (task: Task) => {
        setSelectedTask(task);
        setIsEditModalOpen(true);
    };

    const handleCloseEditModal = () => {
        setIsEditModalOpen(false);
        setSelectedTask(null);
    };

    return (
        <div className="h-screen flex flex-col bg-gray-100">
            <TopBar onCreateTask={() => setIsCreateModalOpen(true)} />

            <div className="flex flex-1 overflow-hidden">
                <Sidebar />

                <main className="flex-1 p-8 overflow-y-auto">
                    {teams === null ? (
                        <div className="flex items-center justify-center h-full">
                            <div className="w-8 h-8 border-4 border-gray-300 border-t-gray-800 rounded-full animate-spin"></div>
                        </div>
                    ) : !currentTeam ? (
                        <div className="flex items-center justify-center h-full">
                            <p className="text-gray-500 text-lg">
                                Takım bulunamadı. Lütfen bir takım oluşturun veya katılın.
                            </p>
                        </div>
                    ) : (
                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCorners}
                            onDragStart={handleDragStart}
                            onDragEnd={handleDragEnd}
                        >
                            <div className="flex gap-6 h-full">
                                <KanbanColumn
                                    id="todo"
                                    title="TO DO"
                                    tasks={todoTasks}
                                    status="todo"
                                    onEditTask={handleEditTask}
                                    userMap={userMap}
                                    taskNumberMap={taskNumberMap}
                                    teamMembers={currentTeam?.members || []}
                                />
                                <KanbanColumn
                                    id="inProgress"
                                    title="IN PROGRESS"
                                    tasks={inProgressTasks}
                                    status="inProgress"
                                    onEditTask={handleEditTask}
                                    userMap={userMap}
                                    taskNumberMap={taskNumberMap}
                                    teamMembers={currentTeam?.members || []}
                                />
                                <KanbanColumn
                                    id="done"
                                    title="DONE"
                                    tasks={doneTasks}
                                    status="done"
                                    onEditTask={handleEditTask}
                                    userMap={userMap}
                                    taskNumberMap={taskNumberMap}
                                    teamMembers={currentTeam?.members || []}
                                />
                            </div>

                            <DragOverlay>
                                {activeTask ? (() => {
                                    const assigneeIds = activeTask.assignedTo || [];
                                    const assignees = assigneeIds.map(id => {
                                        const u = userMap[id];
                                        return u ? { name: u.displayName || 'Unknown' } : null;
                                    }).filter((u): u is { name: string } => u !== null);

                                    const taskNumber = taskNumberMap[activeTask.id] || 0;
                                    const firstAssigneeId = assigneeIds[0];
                                    const userRole = firstAssigneeId && currentTeam
                                        ? currentTeam.members.find(m => m.userId === firstAssigneeId)?.role
                                        : undefined;

                                    return (
                                        <TaskCard
                                            id={activeTask.id}
                                            taskId={`Task #${taskNumber}`}
                                            title={activeTask.title}
                                            description={activeTask.description}
                                            assignees={assignees}
                                            userRole={userRole}
                                            status={activeTask.status}
                                        />
                                    );
                                })() : null}
                            </DragOverlay>
                        </DndContext>
                    )}
                </main>
            </div>

            <CreateTaskModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
            />

            <TaskEditModal
                isOpen={isEditModalOpen}
                onClose={handleCloseEditModal}
                task={selectedTask}
            />
        </div>
    );
};

export default BoardPage;
