import React, { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useTeamStore } from '../stores/teamStore';
import { useNoteStore } from '../stores/noteStore';
import { useUserMap } from '../hooks/useUserMap';
import { useNoteForm } from '../hooks/useNoteForm';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import Button from '../components/Button';
import Input from '../components/Input';

const RepositoryPage: React.FC = () => {
    const { user } = useAuthStore();
    const { currentTeam, subscribeToTeams } = useTeamStore();
    const { notes, subscribeToNotes } = useNoteStore();

    const {
        title,
        content,
        isCreateModalOpen,
        isEditModalOpen,
        selectedNote,
        loading,
        setTitle,
        setContent,
        handleCreateNote,
        handleEditNote,
        handleSaveNote,
        handleCloseModal,
    } = useNoteForm();

    useEffect(() => {
        if (!user) return;
        const unsubscribeTeams = subscribeToTeams(user.uid);
        return unsubscribeTeams;
    }, [user, subscribeToTeams]);

    useEffect(() => {
        if (!currentTeam) return;
        const unsubscribeNotes = subscribeToNotes(currentTeam.id);
        return unsubscribeNotes;
    }, [currentTeam, subscribeToNotes]);

    // Derive all unique user IDs for fetching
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

                <main className="flex-1 p-8 overflow-y-auto">
                    {!currentTeam ? (
                        <div className="flex items-center justify-center h-full">
                            <p className="text-gray-500 text-lg">
                                Takım bulunamadı. Lütfen bir takım oluşturun veya katılın.
                            </p>
                        </div>
                    ) : (
                        <div>

                            {notes === null ? (
                                <div className="flex items-center justify-center h-full">
                                    <div className="w-8 h-8 border-4 border-gray-300 border-t-gray-800 rounded-full animate-spin"></div>
                                </div>
                            ) : notes.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-64 bg-white rounded-lg border-2 border-dashed border-gray-300">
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
                                                className="bg-white rounded-lg border-2 border-black h-[280px] flex flex-col hover:shadow-md transition-shadow"
                                            >
                                                {/* Header: Title + Edit Icon */}
                                                <div className="flex justify-between items-start p-4 pb-2">
                                                    <h3 className="text-lg font-semibold text-gray-900 flex-1">
                                                        {note.title}
                                                    </h3>
                                                    <button
                                                        onClick={() => handleEditNote(note)}
                                                        className="text-gray-600 hover:text-gray-800 text-lg ml-2"
                                                        title="Edit note"
                                                    >
                                                        <img src="/edit.svg" alt="Edit" className="w-4 h-4" />
                                                    </button>
                                                </div>

                                                {/* Content: Scrollable */}
                                                <div className="flex-1 p-4 overflow-y-auto overflow-x-hidden">
                                                    <p className="text-sm text-gray-600 whitespace-pre-wrap wrap-break-word">
                                                        {note.content}
                                                    </p>
                                                </div>

                                                {/* Footer: Date + User */}
                                                <div className="flex justify-between items-center p-4 pt-2 ">
                                                    <span className="text-xs text-gray-500">
                                                        {formattedDate}
                                                    </span>
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-6 h-6 rounded-full bg-gray-800 flex items-center justify-center text-white text-xs font-semibold">
                                                            {displayName.charAt(0).toUpperCase()}
                                                        </div>
                                                        <span className="text-xs text-gray-700">{displayName}</span>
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

            {/* Create/Edit Modal */}
            {(isCreateModalOpen || isEditModalOpen) && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl p-6 m-4 max-h-[90vh] overflow-y-auto">
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">
                            {selectedNote ? 'Edit Note' : 'Create Note'}
                        </h2>

                        <form onSubmit={(e) => handleSaveNote(e, currentTeam?.id || '', user!.uid)} className="space-y-4">
                            <div>
                                <Input
                                    type="text"
                                    name="title"
                                    placeholder="Note Title *"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    required
                                    disabled={loading}
                                />
                            </div>

                            <div>
                                <textarea
                                    name="content"
                                    placeholder="Note Content"
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    disabled={loading}
                                    rows={12}
                                    className="w-full px-5 py-3 border-2 border-[#B2B2B2] rounded-[5px] focus:outline-none focus:ring-1 focus:ring-gray-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed resize-none"
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={handleCloseModal}
                                    disabled={loading}
                                    className="flex-1"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={loading || !title.trim()}
                                    className="flex-1"
                                >
                                    {loading ? 'Saving...' : selectedNote ? 'Update' : 'Create'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RepositoryPage;

