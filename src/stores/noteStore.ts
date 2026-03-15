import { create } from 'zustand';
import { ApiNoteRepository } from '../repositories/api/ApiNoteRepository';
import type { INoteRepository } from '../repositories/interfaces/INoteRepository';
import toast from 'react-hot-toast';

export interface Note {
    id: string;
    teamId: string;
    title: string;
    content: string;
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;
}

interface NoteState {
    notes: Note[] | null;
    loading: boolean;
    error: string | null;

    createNote: (teamId: string, title: string, content: string, createdBy: string) => Promise<void>;
    updateNote: (noteId: string, title: string, content: string) => Promise<void>;
    deleteNote: (noteId: string) => Promise<void>;
    subscribeToNotes: (teamId: string) => () => void;
}

const noteRepository: INoteRepository = new ApiNoteRepository();

export const useNoteStore = create<NoteState>((set) => ({
    notes: null,
    loading: false,
    error: null,

    createNote: async (teamId: string, title: string, content: string, createdBy: string) => {
        set({ loading: true, error: null });

        try {
            await noteRepository.createNote(teamId, title, content, createdBy);
            toast.success('Note created successfully!');
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to create note';
            set({ error: errorMessage });
            toast.error(errorMessage);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    updateNote: async (noteId: string, title: string, content: string) => {
        set({ loading: true, error: null });

        try {
            await noteRepository.updateNote(noteId, title, content);
            toast.success('Note updated successfully!');
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to update note';
            set({ error: errorMessage });
            toast.error(errorMessage);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    deleteNote: async (noteId: string) => {
        set({ loading: true, error: null });

        try {
            await noteRepository.deleteNote(noteId);
            toast.success('Note deleted successfully!');
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to delete note';
            set({ error: errorMessage });
            toast.error(errorMessage);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    subscribeToNotes: (teamId: string) => {
        return noteRepository.subscribeToNotes(
            teamId,
            (notes) => {
                set({ notes });
            },
            (error) => {
                console.error('Error fetching notes:', error);
            }
        );
    }
}));
