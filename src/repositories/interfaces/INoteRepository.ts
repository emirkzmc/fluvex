import type { Note } from '../../stores/noteStore';

export interface INoteRepository {
    createNote(teamId: string, title: string, content: string, createdBy: string): Promise<void>;
    updateNote(noteId: string, title: string, content: string): Promise<void>;
    deleteNote(noteId: string): Promise<void>;
    subscribeToNotes(teamId: string, callback: (notes: Note[]) => void, onError: (error: Error) => void): () => void;
}
