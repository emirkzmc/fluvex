import { apiClient } from '../../config/apiClient';
import type { ITeamRepository } from '../interfaces/ITeamRepository';
import type { Team, TeamMember } from '../../types';

interface ApiResponse<T> {
    data: T;
}

// Custom event to trigger immediate refetch after mutations
const TEAM_REFETCH_EVENT = 'fluvex:teams:refetch';
const emitRefetch = () => window.dispatchEvent(new Event(TEAM_REFETCH_EVENT));

interface ApiTeam {
    id: string;
    name: string;
    description: string;
    joinCode: string;
    ownerId: string;
    members: { userId: string; role: string; joinedAt: string }[];
    createdAt: string;
}

const mapTeam = (t: ApiTeam): Team => ({
    id: t.id,
    name: t.name,
    description: t.description || '',
    joinCode: t.joinCode || '',
    ownerId: t.ownerId,
    members: (t.members || []).map((m): TeamMember => ({
        userId: m.userId,
        role: m.role as TeamMember['role'],
        joinedAt: m.joinedAt ? new Date(m.joinedAt) : new Date(),
    })),
    createdAt: t.createdAt ? new Date(t.createdAt) : new Date(),
});

export class ApiTeamRepository implements ITeamRepository {
    async createTeam(teamData: { name: string; description?: string }): Promise<string> {
        const res = await apiClient.post<ApiResponse<ApiTeam>>('/teams', {
            name: teamData.name,
            description: teamData.description || '',
        });
        emitRefetch();
        return res.data.id;
    }

    async updateTeam(teamId: string, name: string): Promise<void> {
        await apiClient.patch(`/teams/${teamId}`, { name });
        emitRefetch();
    }

    async deleteTeam(teamId: string): Promise<void> {
        await apiClient.delete(`/teams/${teamId}`);
        emitRefetch();
    }

    async getTeam(teamId: string): Promise<Team | null> {
        try {
            const res = await apiClient.get<ApiResponse<ApiTeam>>(`/teams/${teamId}`);
            return mapTeam(res.data);
        } catch {
            return null;
        }
    }

    async getTeamsByJoinCode(joinCode: string): Promise<Team[]> {
        const res = await apiClient.get<ApiResponse<ApiTeam[]>>(`/teams?joinCode=${encodeURIComponent(joinCode)}`);
        return res.data.map(mapTeam);
    }

    async addMember(teamId: string, member: { userId: string; role?: string; joinedAt: string | Date }): Promise<void> {
        await apiClient.post(`/teams/${teamId}/members`, {
            userId: member.userId,
            role: member.role || 'member',
            joinedAt: member.joinedAt instanceof Date ? member.joinedAt.toISOString() : member.joinedAt,
        });
        emitRefetch();
    }

    async removeMember(teamId: string, userId: string): Promise<void> {
        await apiClient.delete(`/teams/${teamId}/members/${userId}`);
        emitRefetch();
    }

    async updateMember(teamId: string, memberToRemove: { userId: string; role: string; joinedAt: string | Date }, memberToAdd: { userId: string; role: string; joinedAt: string | Date }): Promise<void> {
        await apiClient.patch(`/teams/${teamId}/members`, {
            remove: {
                userId: memberToRemove.userId,
                role: memberToRemove.role,
                joinedAt: memberToRemove.joinedAt instanceof Date ? memberToRemove.joinedAt.toISOString() : memberToRemove.joinedAt,
            },
            add: {
                userId: memberToAdd.userId,
                role: memberToAdd.role,
                joinedAt: memberToAdd.joinedAt instanceof Date ? memberToAdd.joinedAt.toISOString() : memberToAdd.joinedAt,
            },
        });
    }

    subscribeToTeams(userId: string, callback: (teams: Team[]) => void, onError: (error: Error) => void): () => void {
        let active = true;

        const fetchTeams = async () => {
            try {
                const res = await apiClient.get<ApiResponse<ApiTeam[]>>(`/teams?userId=${userId}`);
                if (active) {
                    callback(res.data.map(mapTeam));
                }
            } catch (err) {
                if (active) {
                    onError(err instanceof Error ? err : new Error(err && typeof err === 'object' && 'message' in err ? String(err.message) : 'Failed to fetch teams'));
                }
            }
        };

        // Immediate fetch on mutation events
        const onRefetch = () => { if (active) fetchTeams(); };
        window.addEventListener(TEAM_REFETCH_EVENT, onRefetch);

        // İlk fetch
        fetchTeams();

        // Polling: 5 saniyede bir
        const intervalId = setInterval(fetchTeams, 5000);

        return () => {
            active = false;
            clearInterval(intervalId);
            window.removeEventListener(TEAM_REFETCH_EVENT, onRefetch);
        };
    }
}
