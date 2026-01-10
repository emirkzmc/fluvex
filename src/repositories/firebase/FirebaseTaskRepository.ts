import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
    where,
    onSnapshot,
    Timestamp,
    writeBatch,
    orderBy,
    limit,
    getDocs
} from 'firebase/firestore';
import { db } from '../../config/firebaseConfig';
import type { ITaskRepository } from '../interfaces/ITaskRepository';
import type { Task } from '../../types';

export class FirebaseTaskRepository implements ITaskRepository {
    async createTask(teamId: string, title: string, description: string, assignedTo: string[], createdBy: string): Promise<void> {
        // Calculate the new order: max(order) + 1 for the team's 'todo' tasks
        const q = query(
            collection(db, 'tasks'),
            where('teamId', '==', teamId),
            where('status', '==', 'todo'),
            orderBy('order', 'desc'),
            limit(1)
        );
        const querySnapshot = await getDocs(q);
        let newOrder = 0;
        if (!querySnapshot.empty) {
            const lastTask = querySnapshot.docs[0].data();
            newOrder = (lastTask.order || 0) + 1;
        }

        const taskData = {
            teamId,
            title,
            description,
            status: 'todo' as const,
            order: newOrder,
            assignedTo,
            createdBy,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now()
        };
        await addDoc(collection(db, 'tasks'), taskData);
    }

    async updateTask(taskId: string, title: string, description: string): Promise<void> {
        const taskRef = doc(db, 'tasks', taskId);
        await updateDoc(taskRef, {
            title,
            description,
            updatedAt: Timestamp.now()
        });
    }

    async updateTaskStatus(_teamId: string, taskId: string, status: 'todo' | 'inProgress' | 'done'): Promise<void> {
        const taskRef = doc(db, 'tasks', taskId);
        await updateDoc(taskRef, {
            status,
            updatedAt: Timestamp.now()
        });
    }

    async assignTask(taskId: string, userIds: string[]): Promise<void> {
        const taskRef = doc(db, 'tasks', taskId);
        await updateDoc(taskRef, {
            assignedTo: userIds,
            updatedAt: Timestamp.now()
        });
    }

    async deleteTask(_teamId: string, taskId: string): Promise<void> {
        await deleteDoc(doc(db, 'tasks', taskId));
    }

    subscribeToTasks(teamId: string, callback: (tasks: Task[]) => void, onError: (error: Error) => void): () => void {
        const q = query(
            collection(db, 'tasks'),
            where('teamId', '==', teamId)
        );

        return onSnapshot(q, (snapshot) => {
            const tasks: Task[] = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date(),
                updatedAt: doc.data().updatedAt?.toDate() || new Date()
            })) as Task[];

            tasks.sort((a, b) => (a.order || 0) - (b.order || 0));

            callback(tasks);
        }, (error) => {
            onError(error);
        });
    }

    async updateTaskOrders(tasks: { id: string; order: number; status: 'todo' | 'inProgress' | 'done' }[]): Promise<void> {
        const batch = writeBatch(db);

        tasks.forEach(task => {
            const taskRef = doc(db, 'tasks', task.id);
            batch.update(taskRef, {
                order: task.order,
                status: task.status,
                updatedAt: Timestamp.now()
            });
        });

        await batch.commit();
    }
}
