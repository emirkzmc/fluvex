import type { Team } from "../../types";

export interface ITeamCRUD {
    create(teamData: any): Promise<string>;
    update(teamId: string, name: string): Promise<void>;
    delete(teamId: string): Promise<void>;
    getById(teamId: string): Promise<Team | null>;
}

export interface ITeamMemberOperations {
    addMember(teamId: string, member: any): Promise<void>;
    removeMember(teamId: string, userId: string): Promise<void>;
    updateMember(teamId: string, memberToRemove: any, memberToAdd: any): Promise<void>;
}

export interface ITeamQuery {
    getByJoinCode(joinCode: string): Promise<Team[]>;
    subscribeToUserTeams(userId: string, callback: (teams: Team[]) => void, onError: (error: Error) => void): () => void;
}
