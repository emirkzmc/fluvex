import { apiClient } from '../../config/apiClient';
import type { INoteRepository } from '../interfaces/INoteRepository';
import type { Note } from '../../stores/noteStore';

interface ApiResponse<T> {
    data: T;
}

// Custom event to trigger immediate refetch after mutations
const NOTE_REFETCH_EVENT = 'fluvex:notes:refetch';
const emitRefetch = () => window.dispatchEvent(new Event(NOTE_REFETCH_EVENT));

interface ApiNote {
    id: string;
    teamId: string;
    title: string;
    content: string;
    createdBy: string;
    createdAt: string;
    updatedAt: string;
}

const mapNote = (n: ApiNote): Note => ({
    id: n.id,
    teamId: n.teamId,
    title: n.title,
    content: n.content || '',
    createdBy: n.createdBy,
    createdAt: new Date(n.createdAt),
    updatedAt: new Date(n.updatedAt),
});

export class ApiNoteRepository implements INoteRepository {
    async createNote(teamId: string, title: string, content: string, createdBy: string): Promise<void> {
        await apiClient.post('/notes', {
            teamId,
            title,
            content,
            createdBy,
        });
        emitRefetch();
    }

    async updateNote(noteId: string, title: string, content: string): Promise<void> {
        await apiClient.patch(`/notes/${noteId}`, { title, content });
        emitRefetch();
    }

    async deleteNote(noteId: string): Promise<void> {
        await apiClient.delete(`/notes/${noteId}`);
        emitRefetch();
    }

    subscribeToNotes(teamId: string, callback: (notes: Note[]) => void, onError: (error: Error) => void): () => void {
        let active = true;

        const fetchNotes = async () => {
            try {
                const res = await apiClient.get<ApiResponse<ApiNote[]>>(`/notes?teamId=${teamId}`);
                if (active) {
                    const notes = res.data.map(mapNote);
                    notes.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
                    callback(notes);
                }
            } catch (err) {
                if (active) {
                    onError(err instanceof Error ? err : new Error(err && typeof err === 'object' && 'message' in err ? String(err.message) : 'Failed to fetch notes'));
                }
            }
        };

        // Immediate fetch on mutation events
        const onRefetch = () => { if (active) fetchNotes(); };
        window.addEventListener(NOTE_REFETCH_EVENT, onRefetch);

        fetchNotes();
        const intervalId = setInterval(fetchNotes, 5000);

        return () => {
            active = false;
            clearInterval(intervalId);
            window.removeEventListener(NOTE_REFETCH_EVENT, onRefetch);
        };
    }
}
