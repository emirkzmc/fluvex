import React, { useState, useRef, useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useTeamStore } from '../stores/teamStore';
import { useNavigate, useLocation } from 'react-router-dom';
import Button from './Button';

import ProfileEditModal from './modals/ProfileEditModal';

interface TopBarProps {
    onCreateTask?: () => void;
    onCreateNote?: () => void;
}

const TopBar: React.FC<TopBarProps> = ({ onCreateTask, onCreateNote }) => {
    const { user, signOut } = useAuthStore();
    const { currentTeam, teams, setCurrentTeam } = useTeamStore();
    const navigate = useNavigate();
    const location = useLocation();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const isRepositoryPage = location.pathname === '/repository';
    const buttonText = isRepositoryPage ? 'Create Note' : 'Create Task';
    const handleCreateClick = isRepositoryPage ? onCreateNote : onCreateTask;

    const handleTeamChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selectedTeam = teams?.find(t => t.id === e.target.value);
        if (selectedTeam) {
            setCurrentTeam(selectedTeam);
        }
    };

    const handleSignOut = async () => {
        await signOut();
        navigate('/login');
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };

        if (isDropdownOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isDropdownOpen]);

    return (
        <>
            <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
                <div className="flex items-center gap-6">
                    <img src="/Logo.png" alt="Logo" className="w-18" />

                    {currentTeam && teams && teams.length > 0 && (
                        <select
                            value={currentTeam.id}
                            onChange={handleTeamChange}
                            className=" py-2  rounded-md focus:outline-none  font-medium text-gray-800 cursor-pointer"
                        >
                            {teams?.map(team => (
                                <option key={team.id} value={team.id}>
                                    {team.name}
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                <div className="flex items-center gap-4">
                    {handleCreateClick && (
                        <Button
                            onClick={handleCreateClick}
                            className="w-auto px-6 bg-[#CECECE]"
                            variant="bonus"
                        >
                            {buttonText}
                        </Button>
                    )}

                    <div className="relative" ref={dropdownRef}>
                        <div
                            className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-white font-semibold cursor-pointer hover:bg-gray-700 transition-colors overflow-hidden"
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        >
                            {user?.photoURL ? (
                                <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                user?.displayName?.charAt(0).toUpperCase() || 'U'
                            )}
                        </div>

                        {isDropdownOpen && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 py-1 z-50">
                                <button
                                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                                    onClick={() => {
                                        setIsDropdownOpen(false);
                                        setIsProfileModalOpen(true);
                                    }}
                                >
                                    Edit Profile
                                </button>
                                <button
                                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                                    onClick={handleSignOut}
                                >
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <ProfileEditModal
                isOpen={isProfileModalOpen}
                onClose={() => setIsProfileModalOpen(false)}
            />
        </>
    );
};

export default TopBar;
