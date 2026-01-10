import { create } from 'zustand';
import { FirebaseTeamRepository } from '../repositories/firebase/FirebaseTeamRepository';
import type { ITeamRepository } from '../repositories/interfaces/ITeamRepository';
import type { Team } from '../types';

interface TeamState {
    teams: Team[] | null;
    currentTeam: Team | null;
    loading: boolean;
    error: string | null;

    subscribeToTeams: (userId: string) => () => void;
    setCurrentTeam: (team: Team | null) => void;
}

const teamRepository: ITeamRepository = new FirebaseTeamRepository();

export const useTeamStore = create<TeamState>((set) => ({
    teams: null,
    currentTeam: null,
    loading: false,
    error: null,

    subscribeToTeams: (userId: string) => {
        return teamRepository.subscribeToTeams(
            userId,
            (teams) => {
                set({ teams });

                const currentState = useTeamStore.getState();
                if (currentState.currentTeam) {
                    const updatedCurrentTeam = teams.find(t => t.id === currentState.currentTeam?.id);
                    if (updatedCurrentTeam) {
                        set({ currentTeam: updatedCurrentTeam });
                    } else {
                        set({ currentTeam: null });
                        localStorage.removeItem('lastSelectedTeamId');
                    }
                }

                if (teams.length > 0 && !currentState.currentTeam) {
                    const savedTeamId = localStorage.getItem('lastSelectedTeamId');
                    const savedTeam = savedTeamId ? teams.find(t => t.id === savedTeamId) : null;

                    if (savedTeam) {
                        set({ currentTeam: savedTeam });
                    } else {
                        set({ currentTeam: teams[0] });
                        localStorage.setItem('lastSelectedTeamId', teams[0].id);
                    }
                }
            },
            (error) => {
                console.error('Error in teams snapshot:', error);
                set({ teams: [] });
            }
        );
    },

    setCurrentTeam: (team: Team | null) => {
        if (team) {
            localStorage.setItem('lastSelectedTeamId', team.id);
        } else {
            localStorage.removeItem('lastSelectedTeamId');
        }
        set({ currentTeam: team });
    }
}));
