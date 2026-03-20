import React, { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useTeamStore } from '../stores/teamStore';
import { useNoteStore } from '../stores/noteStore';
import { useUserMap } from '../hooks/useUserMap';
import { useNoteForm } from '../hooks/useNoteForm';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import CreateNoteModal from '../components/modals/CreateNoteModal';
import EditNoteModal from '../components/modals/EditNoteModal';
import ConfirmDialog from '../components/modals/ConfirmDialog';

const RepositoryPage: React.FC = () => {
    const { user } = useAuthStore();
    const { currentTeam, subscribeToTeams } = useTeamStore();
    const { notes, subscribeToNotes } = useNoteStore();

    const {
        title,
        content,
        isCreateModalOpen,
        isEditModalOpen,
        loading,
        deleteNoteCandidate,
        setTitle,
        setContent,
        handleCreateNote,
        handleEditNote,
        handleSaveNote,
        handleCloseModal,
        handleDeleteNote,
        confirmDelete,
        cancelDelete,
    } = useNoteForm();

    useEffect(() => {
        if (!user) return;
        const unsubscribeTeams = subscribeToTeams(user.id);
        return unsubscribeTeams;
    }, [user, subscribeToTeams]);

    useEffect(() => {
        if (!currentTeam) return;
        const unsubscribeNotes = subscribeToNotes(currentTeam.id);
        return unsubscribeNotes;
    }, [currentTeam, subscribeToNotes]);

    const userIds = React.useMemo(() => {
        const ids = new Set<string>();
        notes?.forEach(note => ids.add(note.createdBy));
        return Array.from(ids);
    }, [notes]);

    const userMap = useUserMap(userIds);

    return (
        <div className="h-screen flex flex-col bg-gray-100">
            <TopBar onCreateNote={handleCreateNote} />

            <div className="flex flex-1 overflow-hidden">
                <Sidebar />

                <main className="flex-1 p-8 overflow-y-auto custom-scrollbar">
                    {!currentTeam ? (
                        <div className="flex flex-col items-center justify-center h-full animate-pageEnter">
                            <svg className="w-16 h-16 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <p className="text-gray-500 text-lg">
                                No team found. Please create or join a team.
                            </p>
                        </div>
                    ) : (
                        <div>
                            {notes === null ? (
                                <LoadingSpinner className="h-full" />
                            ) : notes.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-64 bg-white rounded-lg border-2 border-dashed border-gray-300 animate-pageEnter">
                                    <svg className="w-12 h-12 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                                    </svg>
                                    <p className="text-gray-500 text-lg mb-4">No notes yet</p>
                                    <Button onClick={handleCreateNote} variant='bonus' className="px-4">
                                        Create Your First Note
                                    </Button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {notes.map((note) => {
                                        const noteUser = userMap[note.createdBy];
                                        const displayName = noteUser?.displayName || 'Unknown User';
                                        const formattedDate = new Date(note.updatedAt).toLocaleDateString('tr-TR', {
                                            day: '2-digit',
                                            month: '2-digit',
                                            year: 'numeric'
                                        });

                                        return (
                                            <div
                                                key={note.id}
                                                onClick={() => handleEditNote(note)}
                                                className="bg-white rounded-lg border border-gray-200 h-[280px] flex flex-col hover:shadow-lg hover:border-gray-300 transition-all duration-200 group cursor-pointer"
                                            >
                                                <div className="flex justify-between items-start p-4 pb-2">
                                                    <h3 className="text-lg font-semibold text-gray-900 flex-1">
                                                        {note.title}
                                                    </h3>
                                                    <div className="flex items-center gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handleEditNote(note); }}
                                                            className="text-gray-400 hover:text-gray-700 p-1.5 rounded-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:opacity-100"
                                                            title="Edit note"
                                                            aria-label={`Edit ${note.title}`}
                                                        >
                                                            <img src="/edit.svg" alt="" aria-hidden="true" className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handleDeleteNote(note); }}
                                                            className="text-gray-400 hover:text-red-600 p-1.5 rounded-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:opacity-100"
                                                            title="Delete note"
                                                            aria-label={`Delete ${note.title}`}
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                <polyline points="3 6 5 6 21 6" />
                                                                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                                                <path d="M10 11v6" />
                                                                <path d="M14 11v6" />
                                                                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </div>

                                                <div className="flex-1 p-4 overflow-y-auto overflow-x-hidden custom-scrollbar">
                                                    <p className="text-sm text-gray-600 whitespace-pre-wrap wrap-break-word">
                                                        {note.content}
                                                    </p>
                                                </div>

                                                <div className="flex justify-between items-center p-4 pt-2 border-t border-gray-100">
                                                    <span className="text-xs text-gray-400">
                                                        {formattedDate}
                                                    </span>
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-6 h-6 rounded-full bg-gray-800 flex items-center justify-center text-white text-xs font-semibold">
                                                            {displayName.charAt(0).toUpperCase()}
                                                        </div>
                                                        <span className="text-xs text-gray-500">{displayName}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                </main>
            </div>

            <CreateNoteModal
                isOpen={isCreateModalOpen}
                title={title}
                content={content}
                loading={loading}
                onClose={handleCloseModal}
                onTitleChange={setTitle}
                onContentChange={setContent}
                onSubmit={(e) => handleSaveNote(e, currentTeam?.id || '', user!.id)}
            />

            <EditNoteModal
                isOpen={isEditModalOpen}
                title={title}
                content={content}
                loading={loading}
                onClose={handleCloseModal}
                onTitleChange={setTitle}
                onContentChange={setContent}
                onSubmit={(e) => handleSaveNote(e, currentTeam?.id || '', user!.id)}
            />

            <ConfirmDialog
                isOpen={!!deleteNoteCandidate}
                title="Are you sure?"
                message="Are you sure you want to delete this note? This action cannot be undone."
                confirmLabel="Yes, Delete"
                cancelLabel="Cancel"
                loading={loading}
                onConfirm={confirmDelete}
                onCancel={cancelDelete}
            />
        </div>
    );
};

export default RepositoryPage;
