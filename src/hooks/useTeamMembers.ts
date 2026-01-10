import { useState, useEffect } from 'react';
import { userService } from '../services/userService';
import { useTeamStore } from '../stores/teamStore';
import type { User } from '../types';

export const useTeamMembers = () => {
    const { currentTeam } = useTeamStore();
    const [members, setMembers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchMembers = async () => {
            if (!currentTeam || !currentTeam.members) {
                setMembers([]);
                return;
            }

            setLoading(true);
            try {
                const memberPromises = currentTeam.members.map(async (member) => {
                    try {
                        return await userService.getUser(member.userId);
                    } catch {
                        // Fallback user object if fetch fails
                        return {
                            id: member.userId,
                            displayName: `User ${member.userId.slice(0, 4)}`,
                            email: '',
                            teamIds: [],
                            createdAt: new Date()
                        } as User;
                    }
                });

                const memberResults = await Promise.all(memberPromises);
                const validMembers = memberResults.filter((m): m is User => m !== null);
                setMembers(validMembers);
            } catch (err: any) {
                console.error('Error fetching members:', err);
                setError(err.message || 'Failed to load members');
            } finally {
                setLoading(false);
            }
        };

        fetchMembers();
    }, [currentTeam]);

    return { members, loading, error };
};
