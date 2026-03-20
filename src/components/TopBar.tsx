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

    // Close dropdown on Escape
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIsDropdownOpen(false);
        };
        if (isDropdownOpen) {
            document.addEventListener('keydown', handleEscape);
        }
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isDropdownOpen]);

    return (
        <>
            <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
                <div className="flex items-center gap-5">
                    <img src="/Logo.png" alt="Fluvex Logo" className="w-14" />

                    {currentTeam && teams && teams.length > 0 && (
                        <select
                            value={currentTeam.id}
                            onChange={handleTeamChange}
                            aria-label="Select team"
                            className="py-1.5 px-8 text-sm rounded-md border border-gray-200 hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-1 font-medium text-gray-800 cursor-pointer transition-all duration-200 bg-white"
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
                        <button
                            className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center text-white text-sm font-semibold cursor-pointer hover:bg-gray-700 transition-colors duration-200 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-2"
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            aria-expanded={isDropdownOpen}
                            aria-haspopup="true"
                            aria-label="User menu"
                        >
                            {user?.photoURL ? (
                                <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                user?.displayName?.charAt(0).toUpperCase() || 'U'
                            )}
                        </button>

                        {isDropdownOpen && (
                            <div
                                className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50 animate-scaleIn origin-top-right"
                                role="menu"
                                aria-orientation="vertical"
                            >
                                <button
                                    role="menuitem"
                                    className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-150 focus-visible:outline-none focus-visible:bg-gray-100"
                                    onClick={() => {
                                        setIsDropdownOpen(false);
                                        setIsProfileModalOpen(true);
                                    }}
                                >
                                    Edit Profile
                                </button>
                                <div className="border-t border-gray-100 my-1" />
                                <button
                                    role="menuitem"
                                    className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-150 focus-visible:outline-none focus-visible:bg-gray-100"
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
