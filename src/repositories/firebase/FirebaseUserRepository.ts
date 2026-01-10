import {
    collection,
    query,
    where,
    getDocs,
    getDoc,
    doc
} from 'firebase/firestore';
import { db } from '../../config/firebaseConfig';
import type { IUserRepository } from '../interfaces/IUserRepository';
import type { User } from '../../types';

export class FirebaseUserRepository implements IUserRepository {
    async findByEmail(email: string): Promise<User | null> {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('email', '==', email));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            return null;
        }

        const userDoc = querySnapshot.docs[0];
        const data = userDoc.data();

        return {
            id: userDoc.id,
            email: data.email,
            displayName: data.displayName,
            createdAt: data.createdAt?.toDate() || new Date()
        } as User;
    }

    async getById(id: string): Promise<User | null> {
        const userRef = doc(db, 'users', id);
        const userDoc = await getDoc(userRef);

        if (!userDoc.exists()) {
            return null;
        }

        const data = userDoc.data();
        return {
            id: userDoc.id,
            email: data.email,
            displayName: data.displayName,
            createdAt: data.createdAt?.toDate() || new Date()
        } as User;
    }

    async getByIds(ids: string[]): Promise<User[]> {
        if (ids.length === 0) {
            return [];
        }

        const batchSize = 10;
        const users: User[] = [];

        for (let i = 0; i < ids.length; i += batchSize) {
            const batch = ids.slice(i, i + batchSize);
            const usersRef = collection(db, 'users');
            const q = query(usersRef, where('__name__', 'in', batch));
            const querySnapshot = await getDocs(q);

            querySnapshot.docs.forEach(doc => {
                const data = doc.data();
                users.push({
                    id: doc.id,
                    email: data.email,
                    displayName: data.displayName,
                    createdAt: data.createdAt?.toDate() || new Date()
                } as User);
            });
        }

        return users;
    }
}
