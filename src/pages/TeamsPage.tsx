import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useTeamStore } from '../stores/teamStore';
import { useTeamMembers } from '../hooks/useTeamMembers';
import { useTeamOperations } from '../hooks/useTeamOperations';
import { useTeamMemberManagement } from '../hooks/useTeamMemberManagement';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import MemberCard from '../components/MemberCard';
import Button from '../components/Button';
import ConfirmDialog from '../components/modals/ConfirmDialog';

const TeamsPage: React.FC = () => {
    const { user } = useAuthStore();
    const { currentTeam, subscribeToTeams } = useTeamStore();
    const { leaveTeam, loading: leaveLoading } = useTeamOperations();
    const { changeMemberRole } = useTeamMemberManagement();
    const { members, loading: membersLoading } = useTeamMembers();
    const navigate = useNavigate();
    const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

    useEffect(() => {
        if (!user) return;
        const unsubscribeTeams = subscribeToTeams(user.id);
        return unsubscribeTeams;
    }, [user, subscribeToTeams]);

    const handleLeaveTeam = async () => {
        if (!currentTeam || !user) return;

        try {
            await leaveTeam(currentTeam.id, user.id);
            setShowLeaveConfirm(false);
        } catch {
            // Error handled by store
        }
    };

    const handleRoleChange = async (userId: string, newRole: 'admin' | 'member') => {
        if (!currentTeam || !user) return;

        try {
            await changeMemberRole(currentTeam.id, userId, newRole);
        } catch {
            // Error handled by store
        }
    };

    const isCurrentUserOwner = currentTeam?.ownerId === user?.id;

    return (
        <div className="h-screen flex flex-col bg-gray-100">
            <TopBar />

            <div className="flex flex-1 overflow-hidden">
                <Sidebar />

                <main className="flex-1 p-8 overflow-y-auto custom-scrollbar">
                    {!currentTeam ? (
                        <div className="flex items-center justify-center h-full animate-pageEnter">
                            <div className="text-center">
                                <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                <h2 className="text-2xl font-bold text-gray-800 mb-4">No Team Selected</h2>
                                <p className="text-gray-600 mb-6">
                                    Please select a team from the dropdown in the top bar.
                                </p>
                                <Button
                                    onClick={() => navigate('/create-team')}
                                    className="w-auto"
                                    size="sm"
                                >
                                    Create New Team
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8">
                                <div className="flex items-center gap-4 flex-1 min-w-0">
                                    <h1 className="text-2xl font-bold text-gray-900 truncate">
                                        {currentTeam.name}
                                    </h1>
                                    <span className="text-gray-400">—</span>
                                    <span className="text-lg text-gray-600">Members</span>
                                    <div className="px-3 py-1.5 border border-gray-300 rounded-md bg-white">
                                        <code className="text-sm font-semibold text-gray-900 tracking-wider">
                                            {currentTeam.joinCode}
                                        </code>
                                    </div>
                                </div>
                                <div className="flex gap-3 shrink-0">
                                    <Button
                                        onClick={() => navigate('/create-team')}
                                        size="sm"
                                    >
                                        Create New Team
                                    </Button>
                                    <Button
                                        onClick={() => setShowLeaveConfirm(true)}
                                        variant="secondary"
                                        disabled={leaveLoading}
                                        className="w-auto px-3 bg-red-50 border-red-300 text-red-700 hover:bg-red-100"
                                        size="sm"
                                    >
                                        Quit The Team
                                    </Button>
                                </div>
                            </div>

                            {membersLoading ? (
                                <div className="flex items-center justify-center h-64">
                                    <div className="text-center">
                                        <div className="w-8 h-8 border-4 border-gray-300 border-t-gray-800 rounded-full animate-spin mx-auto mb-3" />
                                        <p className="text-gray-500 text-sm">Loading members...</p>
                                    </div>
                                </div>
                            ) : members.length === 0 ? (
                                <div className="flex items-center justify-center h-64">
                                    <p className="text-gray-500">No members found</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {members.map((member) => {
                                        const teamMember = currentTeam.members.find(m => m.userId === member.id);
                                        const role = teamMember?.role || 'member';

                                        return (
                                            <MemberCard
                                                key={member.id}
                                                member={member}
                                                role={role}
                                                isOwner={isCurrentUserOwner}
                                                isCurrentUser={member.id === user?.id}
                                                onRoleChange={(newRole) => handleRoleChange(member.id, newRole)}
                                            />
                                        );
                                    })}
                                </div>
                            )}
                        </>
                    )}
                </main>
            </div>

            <ConfirmDialog
                isOpen={showLeaveConfirm}
                title="Leave Team?"
                message={`Are you sure you want to leave "${currentTeam?.name}"? This action cannot be undone.`}
                confirmLabel="Yes, Leave"
                cancelLabel="Cancel"
                loading={leaveLoading}
                onConfirm={handleLeaveTeam}
                onCancel={() => setShowLeaveConfirm(false)}
            />
        </div>
    );
};

export default TeamsPage;
