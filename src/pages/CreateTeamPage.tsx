import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useTeamStore } from '../stores/teamStore';
import { useTeamOperations } from '../hooks/useTeamOperations';
import GeometricBackground from '../components/backgrounds/GeometricBackground';
import Logo from '../components/backgrounds/Logo';
import Input from '../components/Input';
import Button from '../components/Button';
import toast from 'react-hot-toast';

const CreateTeamPage: React.FC = () => {
    const [teamName, setTeamName] = useState('');
    const [description, setDescription] = useState('');
    const [joinCode, setJoinCode] = useState<string | null>(null);
    const { user } = useAuthStore();
    const { createTeam, loading } = useTeamOperations();
    const { setCurrentTeam } = useTeamStore();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user) return;

        try {
            const newTeam = await createTeam(teamName, description, user.id);
            setJoinCode(newTeam.joinCode);
            setCurrentTeam(newTeam);
        } catch {
            // Error handled by store
        }
    };

    const handleContinue = () => {
        navigate('/board');
    };

    return (
        <div className="min-h-screen bg-gray-100 relative overflow-hidden flex items-center justify-center">
            <GeometricBackground />
            <Logo />

            <div className="relative bg-white rounded-xl shadow-2xl p-10 w-full max-w-md animate-pageEnter">
                {!joinCode ? (
                    <>
                        <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">Create Team</h1>
                        <p className="text-center text-gray-600 mb-8">Start your team workspace</p>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <Input
                                type="text"
                                name="teamName"
                                placeholder="Team Name *"
                                value={teamName}
                                onChange={(e) => setTeamName(e.target.value)}
                                required
                            />

                            <div>
                                <textarea
                                    name="description"
                                    placeholder="Team Description (optional)"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    disabled={loading}
                                    rows={4}
                                    className="w-full px-5 py-3 border-2 border-[#B2B2B2] rounded-[5px] focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-1 focus:border-gray-400 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed resize-none hover:border-gray-400"
                                />
                            </div>

                            <Button type="submit" disabled={loading} loading={loading}>
                                Create Team
                            </Button>
                        </form>

                        <Button variant="secondary" onClick={() => navigate('/join-team')} className="w-full mt-3">
                            Join Existing Team
                        </Button>

                        <p className="text-center text-sm text-gray-600 mt-6">
                            <Link to="/board" className="text-gray-800 font-semibold hover:underline transition-colors duration-150">
                                Skip for now →
                            </Link>
                        </p>
                    </>
                ) : (
                    <div className="animate-pageEnter">
                        <div className="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mx-auto mb-4">
                            <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">Team Created!</h1>
                        <p className="text-center text-gray-600 mb-6">Share this code with your team members</p>

                        <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-6 mb-6">
                            <p className="text-sm text-gray-600 text-center mb-2">Team Join Code</p>
                            <div className="flex items-center justify-center gap-3">
                                <code className="text-3xl font-bold text-gray-900 tracking-wider bg-white px-4 py-2 rounded border-2 border-gray-300">
                                    {joinCode}
                                </code>
                                <button
                                    onClick={() => {
                                        navigator.clipboard.writeText(joinCode);
                                        toast.success('Code copied to clipboard!');
                                    }}
                                    className="px-3 py-2 bg-gray-200 hover:bg-gray-300 rounded-md text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-1"
                                    title="Copy code"
                                    aria-label="Copy join code to clipboard"
                                >
                                    📋
                                </button>
                            </div>
                            <p className="text-xs text-gray-500 text-center mt-3">
                                Team members can use this code to join your team
                            </p>
                        </div>

                        <Button onClick={handleContinue} className="w-full">
                            Continue to Board
                        </Button>

                        <p className="text-center text-sm text-gray-600 mt-4">
                            <Link to="/join-team" className="text-gray-800 font-semibold hover:underline transition-colors duration-150">
                                Join Another Team
                            </Link>
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CreateTeamPage;
