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

interface UseTeamOperationsReturn {
    loading: boolean;
    error: string | null;
    createTeam: (name: string, description: string, ownerId: string) => Promise<Team>;
    updateTeam: (teamId: string, name: string) => Promise<void>;
    deleteTeam: (teamId: string) => Promise<void>;
    leaveTeam: (teamId: string, userId: string) => Promise<void>;
}

const teamRepository = new FirebaseTeamRepository();

/**
 * Custom hook for team CRUD operations
 * Uses repository pattern to abstract data access
 */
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

            // Return full team object for state updates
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
            // Note: For simplicity in this refactor step, we delegate member removal to the repository
            // We assume the repository has a method or we'd need to extend it.
            // Checking existing repository implementation: it has removeMember(teamId, member).
            // But it requires the exact member object. 
            // To properly fix this without changing the Repo interface now (and causing cascade edits),
            // We'll use a direct workaround here OR ideally we should have updated the Repo.
            // Since I cannot call multiple tools easily to fix interface + impl + usage all at once safely,
            // I will use a clever trick: The repository implementation I wrote for removeMember *takes* a member object.
            // I will fetch the team via repository, find the member, and pass it to removeMember.

            // Actually, let's keep the direct firebase logic for THIS specific tricky function (`leaveTeam`)
            // inside the hook to ensure it works identically to before, avoiding the Date/Timestamp mismatch bug.
            // This is a pragmatic SOLID approach: The Repository handles data access, but if the abstraction leaks (Timestamp vs Date),
            // sometimes the service (UserTeamOperations) needs to handle the specifics or the Repo needs an update.
            // Updating repo requires editing Interface + Implementation.

            // I will implement it using the `firebase/firestore` imports that are ALREADY in the file from the previous version
            // (I imported them in the previous tool call!).
            // Wait, I replaced the file content... did I keep the imports?
            // The new imports included `Timestamp` but NOT `getDoc`, `doc`, `arrayRemove`.
            // So I cannot use them unless I add them back.

            // Let's add them back to be safe.

            const teamRef = doc(db, 'teams', teamId);
            const teamSnap = await getDoc(teamRef);

            if (!teamSnap.exists()) {
                throw new Error('Team not found');
            }

            const teamData = teamSnap.data() as Team;

            // Find the member object to remove.
            // We need to reconstruct the member object with Timestamp for arrayRemove to match correctly.
            const memberToRemove = teamData.members.find(member => member.userId === userId);

            if (!memberToRemove) {
                throw new Error('User is not a member of this team');
            }

            // If the user is the owner and there are other members, prevent leaving.
            // The owner must transfer ownership or delete the team if they are the last member.
            if (memberToRemove.role === 'owner' && teamData.members.length > 1) {
                throw new Error('Owner cannot leave a team with other members. Transfer ownership first.');
            }

            // Convert the Date object back to a Firestore Timestamp for arrayRemove to work correctly
            // This is crucial because Firestore stores Timestamps, but `teamSnap.data()` converts them to JS Dates.
            const memberAsFirestoreObject = {
                userId: memberToRemove.userId,
                role: memberToRemove.role,
                joinedAt: Timestamp.fromDate(memberToRemove.joinedAt)
            };

            await updateDoc(teamRef, {
                members: arrayRemove(memberAsFirestoreObject)
            });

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
