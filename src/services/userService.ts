import { doc, setDoc, getDoc, deleteDoc, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebaseConfig';
import type { User } from '../types';

class UserService {
    async createUser(userId: string, email: string, displayName: string): Promise<void> {
        try {
            const userRef = doc(db, 'users', userId);
            const userSnap = await getDoc(userRef);

            if (userSnap.exists()) {
                await setDoc(userRef, {
                    email,
                    displayName
                }, { merge: true });
            } else {
                const newUserData: Omit<User, 'id'> = {
                    email,
                    displayName,
                    teamIds: [],
                    createdAt: new Date()
                };

                await setDoc(userRef, {
                    ...newUserData,
                    createdAt: Timestamp.now()
                });
            }
        } catch (error: any) {
            console.error('Error in createUser:', error);
            throw new Error('Failed to create/update user profile');
        }
    }

    async getUser(userId: string): Promise<User | null> {
        try {
            const userDoc = await getDoc(doc(db, 'users', userId));

            if (!userDoc.exists()) {
                return null;
            }

            const data = userDoc.data();
            return {
                id: userDoc.id,
                ...data,
                createdAt: data.createdAt?.toDate() || new Date()
            } as User;
        } catch (error: any) {
            throw new Error('Failed to get user');
        }
    }

    async updateUserTeamIds(userId: string, teamIds: string[]): Promise<void> {
        try {
            await setDoc(
                doc(db, 'users', userId),
                { teamIds },
                { merge: true }
            );
        } catch (error: any) {
            throw new Error('Failed to update user teams');
        }
    }

    async updateUser(userId: string, data: Partial<User>): Promise<void> {
        try {
            await setDoc(
                doc(db, 'users', userId),
                data,
                { merge: true }
            );
        } catch (error: any) {
            console.error('Error in updateUser:', error);
            throw error;
        }
    }

    async deleteFirestoreUserData(userId: string): Promise<void> {
        try {
            await deleteDoc(doc(db, 'users', userId));
        } catch (error) {
            console.error('Error deleting user Firestore data:', error);
            throw new Error('Failed to delete user profile logic');
        }
    }
}

export const userService = new UserService();


