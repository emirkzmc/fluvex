import {
    doc,
    setDoc,
    deleteDoc,
    getDoc,
    Timestamp,
    serverTimestamp
} from 'firebase/firestore';
import { db } from '../../config/firebaseConfig';
import type { ITaskLockRepository } from '../interfaces/ITaskLockRepository';
import type { TaskLock } from '../../types';

export class FirebaseTaskLockRepository implements ITaskLockRepository {
    private collectionName = 'task_locks';
    private lockDurationMinutes = 5;

    async acquireLock(taskId: string, userId: string): Promise<boolean> {
        const lockRef = doc(db, this.collectionName, taskId);
        const lockSnap = await getDoc(lockRef);

        if (lockSnap.exists()) {
            const lockData = lockSnap.data();
            const expiresAt = lockData.expiresAt?.toDate();
            const now = new Date();

            if (lockData.userId !== userId && expiresAt && expiresAt > now) {
                return false;
            }
        }

        const now = new Date();
        const expiresAt = new Date(now.getTime() + this.lockDurationMinutes * 60000);

        await setDoc(lockRef, {
            taskId,
            userId,
            lockedAt: serverTimestamp(),
            expiresAt: Timestamp.fromDate(expiresAt)
        });

        return true;
    }

    async releaseLock(taskId: string, userId: string): Promise<void> {
        const lockRef = doc(db, this.collectionName, taskId);
        const lockSnap = await getDoc(lockRef);

        if (lockSnap.exists()) {
            const lockData = lockSnap.data();
            if (lockData.userId === userId) {
                await deleteDoc(lockRef);
            }
        }
    }

    async checkLock(taskId: string): Promise<TaskLock | null> {
        const lockRef = doc(db, this.collectionName, taskId);
        const lockSnap = await getDoc(lockRef);

        if (lockSnap.exists()) {
            const data = lockSnap.data();
            return {
                taskId: data.taskId,
                userId: data.userId,
                lockedAt: data.lockedAt?.toDate(),
                expiresAt: data.expiresAt?.toDate()
            } as TaskLock;
        }

        return null;
    }
}
