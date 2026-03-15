
import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    query,
    where,
    onSnapshot,
    arrayUnion,
    arrayRemove
} from 'firebase/firestore';
import { db } from '../../config/firebaseConfig';
import type { ITeamRepository } from '../interfaces/ITeamRepository';
import type { Team } from '../../types';
import { DateConverter } from '../../utils/DateConverter';

export class FirebaseTeamRepository implements ITeamRepository {
    async createTeam(teamData: { name: string; description?: string; members?: any[]; createdAt?: string | Date }): Promise<string> {
        const firestoreData = {
            ...teamData,
            members: teamData.members?.map((m: any) => ({
                ...m,
                joinedAt: m.joinedAt instanceof Date ? DateConverter.toFirestore(m.joinedAt) : m.joinedAt
            })),
            memberIds: teamData.members?.map((m: any) => m.userId) || [],
            createdAt: teamData.createdAt instanceof Date ? DateConverter.toFirestore(teamData.createdAt) : teamData.createdAt
        };

        const docRef = await addDoc(collection(db, 'teams'), firestoreData);
        return docRef.id;
    }

    async updateTeam(teamId: string, name: string): Promise<void> {
        const teamRef = doc(db, 'teams', teamId);
        await updateDoc(teamRef, { name });
    }

    async deleteTeam(teamId: string): Promise<void> {
        await deleteDoc(doc(db, 'teams', teamId));
    }

    async getTeam(teamId: string): Promise<Team | null> {
        const teamRef = doc(db, 'teams', teamId);
        const snap = await getDoc(teamRef);

        if (!snap.exists()) {
            return null;
        }

        const data = snap.data();
        return {
            id: snap.id,
            name: data.name,
            description: data.description || '',
            joinCode: data.joinCode || '',
            ownerId: data.ownerId,
            members: data.members?.map((m: any) => ({
                userId: m.userId,
                role: m.role,
                joinedAt: DateConverter.toDate(m.joinedAt)
            })) || [],
            createdAt: DateConverter.toDate(data.createdAt)
        } as Team;
    }

    async getTeamsByJoinCode(joinCode: string): Promise<Team[]> {
        const q = query(
            collection(db, 'teams'),
            where('joinCode', '==', joinCode)
        );
        const snapshot = await getDocs(q);

        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                name: data.name,
                description: data.description || '',
                joinCode: data.joinCode || '',
                ownerId: data.ownerId,
                members: data.members?.map((m: any) => ({
                    userId: m.userId,
                    role: m.role,
                    joinedAt: DateConverter.toDate(m.joinedAt)
                })) || [],
                createdAt: DateConverter.toDate(data.createdAt)
            } as Team;
        });
    }

    async addMember(teamId: string, member: { userId: string; role?: string; joinedAt: string | Date }): Promise<void> {
        const teamRef = doc(db, 'teams', teamId);
        const firestoreMember = {
            ...member,
            joinedAt: member.joinedAt instanceof Date ? DateConverter.toFirestore(member.joinedAt) : member.joinedAt
        };
        await updateDoc(teamRef, {
            members: arrayUnion(firestoreMember),
            memberIds: arrayUnion(member.userId)
        });
    }

    async removeMember(teamId: string, userId: string): Promise<void> {
        const team = await this.getTeam(teamId);
        if (!team) {
            throw new Error('Team not found');
        }

        const memberToRemove = team.members.find(m => m.userId === userId);
        if (!memberToRemove) {
            throw new Error('Member not found');
        }

        const teamRef = doc(db, 'teams', teamId);
        const firestoreMember = {
            userId: memberToRemove.userId,
            role: memberToRemove.role,
            joinedAt: DateConverter.toFirestore(memberToRemove.joinedAt)
        };

        await updateDoc(teamRef, {
            members: arrayRemove(firestoreMember),
            memberIds: arrayRemove(userId)
        });
    }

    async updateMember(teamId: string, memberToRemove: { userId: string; role: string; joinedAt: string | Date }, memberToAdd: { userId: string; role: string; joinedAt: string | Date }): Promise<void> {
        const teamRef = doc(db, 'teams', teamId);

        const firestoreMemberToRemove = {
            ...memberToRemove,
            joinedAt: memberToRemove.joinedAt instanceof Date ?
                DateConverter.toFirestore(memberToRemove.joinedAt) : memberToRemove.joinedAt
        };

        const firestoreMemberToAdd = {
            ...memberToAdd,
            joinedAt: memberToAdd.joinedAt instanceof Date ?
                DateConverter.toFirestore(memberToAdd.joinedAt) : memberToAdd.joinedAt
        };

        await updateDoc(teamRef, {
            members: arrayRemove(firestoreMemberToRemove)
        });

        await updateDoc(teamRef, {
            members: arrayUnion(firestoreMemberToAdd)
        });
    }

    subscribeToTeams(userId: string, callback: (teams: Team[]) => void, onError: (error: Error) => void): () => void {
        const q = query(
            collection(db, 'teams'),
            where('memberIds', 'array-contains', userId)
        );

        return onSnapshot(q, (snapshot) => {
            const teams: Team[] = snapshot.docs
                .map(doc => {
                    const data = doc.data();
                    return {
                        id: doc.id,
                        name: data.name,
                        description: data.description || '',
                        joinCode: data.joinCode || '',
                        ownerId: data.ownerId,
                        members: data.members?.map((m: any) => ({
                            userId: m.userId,
                            role: m.role,
                            joinedAt: DateConverter.toDate(m.joinedAt)
                        })) || [],
                        createdAt: DateConverter.toDate(data.createdAt)
                    } as Team;
                });

            callback(teams);
        }, onError);
    }
}
