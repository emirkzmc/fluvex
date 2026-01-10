export interface User {
    id: string;
    email: string;
    displayName: string;
    photoURL?: string | null;
    teamIds: string[];
    createdAt: Date;
}

export type TeamRole = 'owner' | 'admin' | 'member';

export interface TeamMember {
    userId: string;
    role: TeamRole;
    joinedAt: Date;
}

export interface Team {
    id: string;
    name: string;
    description?: string;
    joinCode: string;
    ownerId: string;
    members: TeamMember[];
    createdAt: Date;
}

export interface Board {
    id: string;
    teamId: string;
    name: string;
    columns: Column[];
    createdAt: Date;
}

export interface Column {
    id: string;
    title: string;
    taskIds: string[];
}

export interface Task {
    id: string;
    teamId: string;
    title: string;
    description?: string;
    status: 'todo' | 'inProgress' | 'done';
    order: number;
    assignedTo?: string[];
    createdBy: string;
    priority?: 'low' | 'medium' | 'high';
    dueDate?: Date;
    createdAt: Date;
    updatedAt: Date;
}

export interface TaskLock {
    taskId: string;
    userId: string;
    lockedAt: Date;
    expiresAt: Date;
}
