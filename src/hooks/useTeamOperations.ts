import { useState } from 'react';
import {
    Timestamp,
    doc,
    getDoc,
    updateDoc,
    arrayRemove
} from 'firebase/firestore';
import { db } from '../config/firebaseConfig';
import toast from 'react-hot-toast';
import type { Team } from '../types';
import { FirebaseTeamRepository } from '../repositories/firebase/FirebaseTeamRepository';
import { userService } from '../services/userService';

interface UseTeamOperationsReturn {
    loading: boolean;
    error: string | null;
    createTeam: (name: string, description: string, ownerId: string) => Promise<Team>;
    updateTeam: (teamId: string, name: string) => Promise<void>;
    deleteTeam: (teamId: string) => Promise<void>;
    leaveTeam: (teamId: string, userId: string) => Promise<void>;
}

const teamRepository = new FirebaseTeamRepository();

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
                members: [{
                    userId: ownerId,
                    role: 'owner' as const,
                    joinedAt: Timestamp.now()
                }],
                createdAt: Timestamp.now()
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
        } catch (err: any) {
            const errorMessage = err.message || 'Failed to create team';
            setError(errorMessage);
            toast.error(errorMessage);
            throw err;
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
        } catch (err: any) {
            const errorMessage = err.message || 'Failed to update team';
            setError(errorMessage);
            toast.error(errorMessage);
            throw err;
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
        } catch (err: any) {
            const errorMessage = err.message || 'Failed to delete team';
            setError(errorMessage);
            toast.error(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const leaveTeam = async (teamId: string, userId: string): Promise<void> => {
        setLoading(true);
        setError(null);

        try {

            const teamRef = doc(db, 'teams', teamId);
            const teamSnap = await getDoc(teamRef);

            if (!teamSnap.exists()) {
                throw new Error('Team not found');
            }

            const teamData = teamSnap.data() as Team;

            const memberToRemove = teamData.members.find(member => member.userId === userId);

            if (!memberToRemove) {
                throw new Error('User is not a member of this team');
            }

            if (memberToRemove.role === 'owner' && teamData.members.length > 1) {
                throw new Error('Owner cannot leave a team with other members. Transfer ownership first.');
            }

            const joinedAtTimestamp = memberToRemove.joinedAt instanceof Date
                ? Timestamp.fromDate(memberToRemove.joinedAt)
                : memberToRemove.joinedAt;

            const memberAsFirestoreObject = {
                userId: memberToRemove.userId,
                role: memberToRemove.role,
                joinedAt: joinedAtTimestamp
            };

            await updateDoc(teamRef, {
                members: arrayRemove(memberAsFirestoreObject)
            });

            const currentUser = await userService.getUser(userId);
            if (currentUser) {
                const updatedTeamIds = currentUser.teamIds.filter(id => id !== teamId);
                await userService.updateUserTeamIds(userId, updatedTeamIds);
            }

            toast.success('Left team successfully!');
        } catch (err: any) {
            const errorMessage = err.message || 'Failed to leave team';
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
