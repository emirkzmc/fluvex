import { useState } from 'react';
import toast from 'react-hot-toast';
import type { Team } from '../types';
import { ApiTeamRepository } from '../repositories/api/ApiTeamRepository';

interface UseTeamOperationsReturn {
    loading: boolean;
    error: string | null;
    createTeam: (name: string, description: string, ownerId: string) => Promise<Team>;
    updateTeam: (teamId: string, name: string) => Promise<void>;
    deleteTeam: (teamId: string) => Promise<void>;
    leaveTeam: (teamId: string, userId: string) => Promise<void>;
}

const teamRepository = new ApiTeamRepository();

export const useTeamOperations = (): UseTeamOperationsReturn => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const generateJoinCode = (): string => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let result = '';
        for (let i = 0; i < 6; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    };

    const createTeam = async (name: string, description: string, ownerId: string): Promise<Team> => {
        setLoading(true);
        setError(null);

        try {
            const joinCode = generateJoinCode();

            const teamData = {
                name,
                description: description || '',
                joinCode,
                ownerId,
            };

            const docId = await teamRepository.createTeam(teamData);
            toast.success('Team created successfully!');

            return {
                id: docId,
                name,
                description: description || '',
                joinCode,
                ownerId,
                members: [{
                    userId: ownerId,
                    role: 'owner' as const,
                    joinedAt: new Date()
                }],
                createdAt: new Date()
            };
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to create team';
            setError(errorMessage);
            toast.error(errorMessage);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const updateTeam = async (teamId: string, name: string): Promise<void> => {
        setLoading(true);
        setError(null);

        try {
            await teamRepository.updateTeam(teamId, name);
            toast.success('Team updated successfully!');
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to update team';
            setError(errorMessage);
            toast.error(errorMessage);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const deleteTeam = async (teamId: string): Promise<void> => {
        setLoading(true);
        setError(null);

        try {
            await teamRepository.deleteTeam(teamId);
            toast.success('Team deleted successfully!');
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Takım güncellenemedi';
            setError(errorMessage);
            toast.error(errorMessage);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // Api üzerinden ayrılma işlemi
    const leaveTeam = async (teamId: string, userId: string): Promise<void> => {
        setLoading(true);
        setError(null);

        try {
            // Sahiplik kontrolü veya diğer business logic'ler backend'de validate edildiği için
            // direkt API çağrısı yapıyoruz. Eğer backend 400 dönerse (owner çıkamaz vs.) catch'e düşer.
            await teamRepository.removeMember(teamId, userId);
            
            toast.success('Left team successfully!');
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to leave team';
            setError(errorMessage);
            toast.error(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return {
        loading,
        error,
        createTeam,
        updateTeam,
        deleteTeam,
        leaveTeam
    };
};
