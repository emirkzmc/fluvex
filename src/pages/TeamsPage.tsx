import React, { useEffect } from 'react';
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

const TeamsPage: React.FC = () => {
    const { user } = useAuthStore();
    const { currentTeam, subscribeToTeams } = useTeamStore();
    const { leaveTeam, loading: leaveLoading } = useTeamOperations();
    const { changeMemberRole } = useTeamMemberManagement();
    const { members, loading: membersLoading } = useTeamMembers();
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) return;
        const unsubscribeTeams = subscribeToTeams(user.uid);
        return unsubscribeTeams;
    }, [user, subscribeToTeams]);

    const handleLeaveTeam = async () => {
        if (!currentTeam || !user) return;

        if (!window.confirm(`Are you sure you want to leave "${currentTeam.name}"? This action cannot be undone.`)) {
            return;
        }

        try {
            await leaveTeam(currentTeam.id, user.uid);
        } catch (error) {
            // Error handled by hook
        }
    };

    const handleRoleChange = async (userId: string, newRole: 'admin' | 'member') => {
        if (!currentTeam || !user) return;

        try {
            await changeMemberRole(currentTeam.id, userId, newRole);
        } catch (error) {
            // Error handled by hook
        }
    };

    // Check if current user is owner
    const isCurrentUserOwner = currentTeam?.ownerId === user?.uid;

    return (
        <div className="h-screen flex flex-col bg-gray-100">
            <TopBar />

            <div className="flex flex-1 overflow-hidden">
                <Sidebar />

                <main className="flex-1 p-8 overflow-y-auto">
                    {!currentTeam ? (
                        <div className="flex items-center justify-center h-full">
                            <div className="text-center">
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
                            {/* Header */}
                            <div className="flex items-center gap-4 mb-8">
                                <h1 className="text-3xl font-bold text-gray-900">
                                    {currentTeam.name} - Members -
                                </h1>
                                <div className="px-4 py-2 border-2 border-black rounded bg-white">
                                    <span className="text-lg font-semibold text-gray-900">
                                        {currentTeam.joinCode}
                                    </span>
                                </div>
                                <div className="ml-auto flex gap-3">
                                    <Button
                                        onClick={() => navigate('/create-team')}
                                        size="sm"
                                    >
                                        Create New Team
                                    </Button>
                                    <Button
                                        onClick={handleLeaveTeam}
                                        variant="secondary"
                                        disabled={leaveLoading}
                                        className="w-auto px-3 bg-red-50 border-red-300 text-red-700 hover:bg-red-100"
                                        size="sm"
                                    >
                                        Quit The Team
                                    </Button>
                                </div>
                            </div>

                            {/* Members Grid */}
                            {membersLoading ? (
                                <div className="flex items-center justify-center h-64">
                                    <p className="text-gray-500">Loading members...</p>
                                </div>
                            ) : members.length === 0 ? (
                                <div className="flex items-center justify-center h-64">
                                    <p className="text-gray-500">No members found</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {members.map((member) => {
                                        // Find member's role from team.members array
                                        const teamMember = currentTeam.members.find(m => m.userId === member.id);
                                        const role = teamMember?.role || 'member';

                                        return (
                                            <MemberCard
                                                key={member.id}
                                                member={member}
                                                role={role}
                                                isOwner={isCurrentUserOwner}
                                                isCurrentUser={member.id === user?.uid}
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
        </div>
    );
};

export default TeamsPage;

