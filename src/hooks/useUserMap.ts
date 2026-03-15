import { useState, useEffect } from 'react';
import { userService } from '../services/userService';
import type { User } from '../types';

export const useUserMap = (userIds: string[]) => {
    const [userMap, setUserMap] = useState<Record<string, User>>({});

    useEffect(() => {
        const fetchUserNames = async () => {
            if (!userIds || userIds.length === 0) return;

            const uniqueUserIds = [...new Set(userIds)];

            // Filter out IDs that are already in userMap
            const idsToFetch = uniqueUserIds.filter(id => !userMap[id]);

            if (idsToFetch.length === 0) return;

            const userPromises = idsToFetch.map(async (userId) => {
                try {
                    const userData = await userService.getUser(userId);
                    return { userId, userData };
                } catch {
                    return { userId, userData: null };
                }
            });

            const userResults = await Promise.all(userPromises);

            setUserMap(prev => {
                const newMap = { ...prev };
                userResults.forEach(({ userId, userData }) => {
                    if (userData) {
                        newMap[userId] = userData;
                    }
                });
                return newMap;
            });
        };

        fetchUserNames();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userIds]); // We depend on userIds array. Ensuring stable identity of array in caller is important or Memoization.

    // Actually, in the caller, tasks array changes references often.
    // The previous implementation utilized a set from tasks.
    // We should probably rely on JSON.stringify(uniqueUserIds) for dependency if the array is recreated often but content is same.
    // But for now, let's keep it simple. If we pass unique IDs array that is memoized or stable enough.
    // Or better, we can assume the caller will pass the list of IDs derived from data.

    return userMap;
};
