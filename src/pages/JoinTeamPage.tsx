import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useTeamStore } from '../stores/teamStore';
import { useTeamMemberManagement } from '../hooks/useTeamMemberManagement';
import GeometricBackground from '../components/backgrounds/GeometricBackground';
import Input from '../components/Input';
import Button from '../components/Button';

const JoinTeamPage: React.FC = () => {
    const [teamCode, setTeamCode] = useState('');
    const { user } = useAuthStore();
    const { joinTeamByCode, loading } = useTeamMemberManagement();
    const { setCurrentTeam } = useTeamStore();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user) return;

        try {
            const joinedTeam = await joinTeamByCode(teamCode, user.uid);
            setCurrentTeam(joinedTeam);
            navigate('/board');
        } catch (error) {
            // Error handled by hook
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 relative overflow-hidden flex items-center justify-center">
            <GeometricBackground />

            {/* Join Team Card */}
            <div className="relative bg-white rounded-lg shadow-2xl p-10 w-full max-w-md">
                <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">Join The Team</h1>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <Input
                        type="text"
                        name="teamCode"
                        placeholder="Enter Team Code (6 characters)"
                        value={teamCode}
                        onChange={(e) => setTeamCode(e.target.value.toUpperCase())}
                        required
                        maxLength={6}
                    />
                    <p className="text-xs text-gray-500 text-center">
                        Enter the 6-character team code to join
                    </p>

                    <Button type="submit" disabled={loading}>
                        {loading ? 'Joining...' : 'Join'}
                    </Button>
                </form>

                <p className="text-center text-sm text-gray-600 mt-6">
                    <Link to="/create-team" className="text-gray-800 font-semibold hover:underline">
                        Create Team
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default JoinTeamPage;
