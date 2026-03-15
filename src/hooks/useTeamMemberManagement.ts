import { useState } from 'react';
import toast from 'react-hot-toast';
import type { Team, TeamMember } from '../types';
import { ApiTeamRepository } from '../repositories/api/ApiTeamRepository';
import { ApiUserRepository } from '../repositories/api/ApiUserRepository';

interface UseTeamMemberManagementReturn {
    loading: boolean;
    error: string | null;
    addMember: (teamId: string, email: string) => Promise<void>;
    changeMemberRole: (teamId: string, userId: string, newRole: 'admin' | 'member') => Promise<void>;
    joinTeamByCode: (joinCode: string, userId: string) => Promise<Team>;
}

const teamRepository = new ApiTeamRepository();
const userRepository = new ApiUserRepository();

export const useTeamMemberManagement = (): UseTeamMemberManagementReturn => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const addMember = async (teamId: string, email: string): Promise<void> => {
        setLoading(true);
        setError(null);

        try {
            const user = await userRepository.findByEmail(email);

            if (!user) {
                throw new Error('User not found with this email');
            }

            const team = await teamRepository.getTeam(teamId);
            if (!team) {
                throw new Error('Team not found');
            }

            const isAlreadyMember = team.members.some(m => m.userId === user.id);
            if (isAlreadyMember) {
                throw new Error('User is already a member of this team');
            }

            const newMember: TeamMember = {
                userId: user.id,
                role: 'member',
                joinedAt: new Date()
            };

            await teamRepository.addMember(teamId, newMember);
            toast.success('Member added successfully!');
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to add member';
            setError(errorMessage);
            toast.error(errorMessage);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const changeMemberRole = async (teamId: string, userId: string, newRole: 'admin' | 'member'): Promise<void> => {
        setLoading(true);
        setError(null);

        try {
            const team = await teamRepository.getTeam(teamId);
            if (!team) {
                throw new Error('Team not found');
            }

            const memberIndex = team.members.findIndex(m => m.userId === userId);
            if (memberIndex === -1) {
                throw new Error('Member not found');
            }

            const oldMember = team.members[memberIndex];

            // Only update if role is different
            if (oldMember.role === newRole) {
                return;
            }

            const newMember = { ...oldMember, role: newRole };

            await teamRepository.updateMember(teamId, oldMember, newMember);
            toast.success('Member role updated successfully!');
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to change member role';
            setError(errorMessage);
            toast.error(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const joinTeamByCode = async (joinCode: string, userId: string): Promise<Team> => {
        setLoading(true);
        setError(null);

        try {
            const teams = await teamRepository.getTeamsByJoinCode(joinCode);

            if (teams.length === 0) {
                throw new Error('Invalid join code');
            }

            const team = teams[0];

            if (team.members.some(m => m.userId === userId)) {
                // Already a member, just return the team
                return team;
            }

            const newMember: TeamMember = {
                userId,
                role: 'member' as const,
                joinedAt: new Date() // Type-safe: TeamMember expects Date
            };

            await teamRepository.addMember(team.id, newMember);
            toast.success('Joined team successfully!');

            // Return updated team
            return {
                ...team,
                members: [...team.members, newMember]
            };
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to join team';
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
        addMember,
        changeMemberRole,
        joinTeamByCode
    };
};
