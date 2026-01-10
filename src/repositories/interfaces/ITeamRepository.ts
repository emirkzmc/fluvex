import type { Team } from '../../types';

export interface ITeamRepository {
    createTeam(teamData: any): Promise<string>; 
    updateTeam(teamId: string, name: string): Promise<void>;
    deleteTeam(teamId: string): Promise<void>;
    getTeam(teamId: string): Promise<Team | null>;
    getTeamsByJoinCode(joinCode: string): Promise<Team[]>;

    addMember(teamId: string, member: any): Promise<void>;
    removeMember(teamId: string, userId: string): Promise<void>;
    updateMember(teamId: string, memberToRemove: any, memberToAdd: any): Promise<void>;

    subscribeToTeams(userId: string, callback: (teams: Team[]) => void, onError: (error: Error) => void): () => void;
}
