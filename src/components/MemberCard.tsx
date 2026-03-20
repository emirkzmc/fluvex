import React, { useState, useRef, useEffect } from 'react';
import type { TeamRole } from '../types';

interface MemberCardProps {
    member: {
        id: string;
        displayName: string;
        email: string;
        photoURL?: string | null;
    };
    role: TeamRole;
    isOwner?: boolean; 
    isCurrentUser?: boolean; 
    onRoleChange?: (newRole: 'admin' | 'member') => void;
}

const MemberCard: React.FC<MemberCardProps> = ({ member, role, isOwner = false, isCurrentUser = false, onRoleChange }) => {
    const [showRoleMenu, setShowRoleMenu] = useState(false);
    const roleMenuRef = useRef<HTMLDivElement>(null);

    const getRoleDisplay = (role: TeamRole) => {
        switch (role) {
            case 'owner':
                return { text: 'Owner', bgColor: 'bg-blue-100', textColor: 'text-blue-800' };
            case 'admin':
                return { text: 'Admin', bgColor: 'bg-purple-100', textColor: 'text-purple-800' };
            case 'member':
                return { text: 'Member', bgColor: 'bg-gray-100', textColor: 'text-gray-800' };
        }
    };

    const roleStyle = getRoleDisplay(role);
    const canChangeRole = isOwner && role !== 'owner' && onRoleChange;

    const handleRoleChange = (newRole: 'admin' | 'member') => {
        if (onRoleChange) {
            onRoleChange(newRole);
        }
        setShowRoleMenu(false);
    };

    // Click outside to close role menu
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (roleMenuRef.current && !roleMenuRef.current.contains(event.target as Node)) {
                setShowRoleMenu(false);
            }
        };

        if (showRoleMenu) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showRoleMenu]);

    // ESC to close role menu
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setShowRoleMenu(false);
        };
        if (showRoleMenu) {
            document.addEventListener('keydown', handleEscape);
        }
        return () => document.removeEventListener('keydown', handleEscape);
    }, [showRoleMenu]);

    return (
        <div className={`bg-white border rounded-lg p-4 flex items-center gap-4 transition-all duration-200 ${isCurrentUser ? 'border-blue-500 border-2 bg-blue-50/50' : 'border-gray-200'
            }`}>
            <div className="w-14 h-14 rounded-full bg-gray-300 shrink-0 overflow-hidden">
                {member.photoURL ? (
                    <img src={member.photoURL} alt={member.displayName} className="w-full h-full object-cover" />
                ) : member.displayName ? (
                    <div className="w-full h-full flex items-center justify-center bg-gray-700 text-white text-xl font-bold">
                        {member.displayName.charAt(0).toUpperCase()}
                    </div>
                ) : null}
            </div>

            <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-gray-900 truncate">
                    {member.displayName}
                    {isCurrentUser && <span className="text-xs font-normal text-gray-500 ml-2">(You)</span>}
                </h3>
                <p className="text-sm text-gray-500 truncate">
                    {member.email}
                </p>
            </div>

            <div className="shrink-0 relative" ref={roleMenuRef}>
                <button
                    onClick={() => canChangeRole && setShowRoleMenu(!showRoleMenu)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all duration-150 ${roleStyle.bgColor} ${roleStyle.textColor} ${canChangeRole ? 'cursor-pointer hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-1' : 'cursor-default'}`}
                    disabled={!canChangeRole}
                    aria-expanded={showRoleMenu}
                    aria-haspopup={canChangeRole ? 'true' : undefined}
                >
                    {roleStyle.text}
                    {canChangeRole && <span className="ml-1 text-[10px]">▼</span>}
                </button>

                {showRoleMenu && canChangeRole && (
                    <div className="absolute right-0 mt-2 w-36 bg-white border border-gray-200 rounded-lg shadow-lg z-10 animate-scaleIn origin-top-right overflow-hidden">
                        <button
                            onClick={() => handleRoleChange('admin')}
                            className="w-full text-left px-4 py-2.5 text-sm hover:bg-purple-50 transition-colors duration-150 focus-visible:outline-none focus-visible:bg-purple-50"
                        >
                            Make Admin
                        </button>
                        <div className="border-t border-gray-100" />
                        <button
                            onClick={() => handleRoleChange('member')}
                            className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors duration-150 focus-visible:outline-none focus-visible:bg-gray-50"
                        >
                            Make Member
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MemberCard;
