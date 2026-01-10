import { useState } from 'react';
import { useNoteStore } from '../stores/noteStore';
import type { Note } from '../stores/noteStore';

interface UseNoteFormReturn {
    // Form state
    title: string;
    content: string;
    selectedNote: Note | null;
    isCreateModalOpen: boolean;
    isEditModalOpen: boolean;
    loading: boolean;

    // Form actions
    setTitle: (title: string) => void;
    setContent: (content: string) => void;
    handleCreateNote: () => void;
    handleEditNote: (note: Note) => void;
    handleSaveNote: (e: React.FormEvent, currentTeamId: string, userId: string) => Promise<void>;
    handleCloseModal: () => void;
}

/**
 * Custom hook to manage note form state and operations
 * Extracts business logic from RepositoryPage to follow SRP
 */
export const useNoteForm = (): UseNoteFormReturn => {
    const { createNote, updateNote, loading } = useNoteStore();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedNote, setSelectedNote] = useState<Note | null>(null);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');

    const handleCreateNote = () => {
        setTitle('');
        setContent('');
        setSelectedNote(null);
        setIsCreateModalOpen(true);
    };

    const handleEditNote = (note: Note) => {
        setSelectedNote(note);
        setTitle(note.title);
        setContent(note.content);
        setIsEditModalOpen(true);
    };

    const handleSaveNote = async (e: React.FormEvent, currentTeamId: string, userId: string) => {
        e.preventDefault();

        if (!currentTeamId || !userId || !title.trim()) return;

        try {
            if (selectedNote) {
                await updateNote(selectedNote.id, title.trim(), content.trim());
            } else {
                await createNote(currentTeamId, title.trim(), content.trim(), userId);
            }
            setIsCreateModalOpen(false);
            setIsEditModalOpen(false);
            setTitle('');
            setContent('');
            setSelectedNote(null);
        } catch (error) {
            // Error handled by store
        }
    };

    const handleCloseModal = () => {
        setIsCreateModalOpen(false);
        setIsEditModalOpen(false);
        setTitle('');
        setContent('');
        setSelectedNote(null);
    };

    return {
        title,
        content,
        selectedNote,
        isCreateModalOpen,
        isEditModalOpen,
        loading,
        setTitle,
        setContent,
        handleCreateNote,
        handleEditNote,
        handleSaveNote,
        handleCloseModal,
    };
};
