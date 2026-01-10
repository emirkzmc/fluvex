import type { Task, TeamRole } from '../types';

export const canEditTask = (task: Task, userId: string, userRole: TeamRole): boolean => {
    if (userRole === 'owner' || userRole === 'admin') {
        return true;
    }
    return task.createdBy === userId;
};

export const canDeleteTask = (task: Task, userId: string, userRole: TeamRole): boolean => {
    if (userRole === 'owner' || userRole === 'admin') {
        return true;
    }
    return task.createdBy === userId;
};

export const canDeleteTeam = (userRole: TeamRole): boolean => {
    return userRole === 'owner';
};

export const canManageMembers = (userRole: TeamRole): boolean => {
    return userRole === 'owner' || userRole === 'admin';
};

export const canEditTeam = (userRole: TeamRole): boolean => {
    return userRole === 'owner' || userRole === 'admin';
};

export const canChangeRoles = (userRole: TeamRole): boolean => {
    return userRole === 'owner';
};

export const getUserRole = (userId: string, ownerId: string, members: Array<{ userId: string; role: TeamRole }>): TeamRole => {
    if (userId === ownerId) {
        return 'owner';
    }

    const member = members.find(m => m.userId === userId);
    return member?.role || 'member';
};
