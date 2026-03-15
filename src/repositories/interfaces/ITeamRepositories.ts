import type { Team } from "../../types";

export interface ITeamCRUD {
    create(teamData: { name: string; description?: string }): Promise<string>;
    update(teamId: string, name: string): Promise<void>;
    delete(teamId: string): Promise<void>;
    getById(teamId: string): Promise<Team | null>;
}

export interface ITeamMemberOperations {
    addMember(teamId: string, member: { userId: string; role?: string; joinedAt: string | Date }): Promise<void>;
    removeMember(teamId: string, userId: string): Promise<void>;
    updateMember(teamId: string, memberToRemove: { userId: string; role: string; joinedAt: string | Date }, memberToAdd: { userId: string; role: string; joinedAt: string | Date }): Promise<void>;
}

export interface ITeamQuery {
    getByJoinCode(joinCode: string): Promise<Team[]>;
    subscribeToUserTeams(userId: string, callback: (teams: Team[]) => void, onError: (error: Error) => void): () => void;
}
