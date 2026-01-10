import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
    where,
    onSnapshot,
    Timestamp
} from 'firebase/firestore';
import { db } from '../../config/firebaseConfig';
import type { INoteRepository } from '../interfaces/INoteRepository';
import type { Note } from '../../stores/noteStore';

export class FirebaseNoteRepository implements INoteRepository {
    async createNote(teamId: string, title: string, content: string, createdBy: string): Promise<void> {
        const noteData = {
            teamId,
            title,
            content,
            createdBy,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now()
        };
        await addDoc(collection(db, 'notes'), noteData);
    }

    async updateNote(noteId: string, title: string, content: string): Promise<void> {
        const noteRef = doc(db, 'notes', noteId);
        await updateDoc(noteRef, {
            title,
            content,
            updatedAt: Timestamp.now()
        });
    }

    async deleteNote(noteId: string): Promise<void> {
        await deleteDoc(doc(db, 'notes', noteId));
    }

    subscribeToNotes(teamId: string, callback: (notes: Note[]) => void, onError: (error: Error) => void): () => void {
        const q = query(
            collection(db, 'notes'),
            where('teamId', '==', teamId)
        );

        return onSnapshot(q, (snapshot) => {
            const notes: Note[] = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date(),
                updatedAt: doc.data().updatedAt?.toDate() || new Date()
            })) as Note[];

            notes.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

            callback(notes);
        }, (error) => {
            onError(error);
        });
    }
}
