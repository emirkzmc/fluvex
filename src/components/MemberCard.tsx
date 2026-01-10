import React, { useState } from 'react';
import type { TeamRole } from '../types';

interface MemberCardProps {
    member: {
        id: string;
        displayName: string;
        email: string;
        photoURL?: string | null;
    };
    role: TeamRole;
    isOwner?: boolean;  // Is the current user the team owner
    isCurrentUser?: boolean; // Is this card for the current user
    onRoleChange?: (newRole: 'admin' | 'member') => void;
}

const MemberCard: React.FC<MemberCardProps> = ({ member, role, isOwner = false, isCurrentUser = false, onRoleChange }) => {
    const [showRoleMenu, setShowRoleMenu] = useState(false);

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

    return (
        <div className={`bg-white border rounded-lg p-4 flex items-center gap-4 hover:shadow-md transition-shadow ${isCurrentUser ? 'border-blue-500 border-2 bg-blue-50' : 'border-black'
            }`}>
            {/* Profile Picture */}
            <div className="w-16 h-16 rounded-full bg-gray-300 shrink-0 overflow-hidden">
                {member.photoURL ? (
                    <img src={member.photoURL} alt={member.displayName} className="w-full h-full object-cover" />
                ) : member.displayName ? (
                    <div className="w-full h-full flex items-center justify-center bg-gray-700 text-white text-xl font-bold">
                        {member.displayName.charAt(0).toUpperCase()}
                    </div>
                ) : null}
            </div>

            {/* Member Info */}
            <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-gray-900 truncate">
                    {member.displayName}
                </h3>
                <p className="text-sm text-gray-600 truncate">
                    {member.email}
                </p>
            </div>

            {/* Role Tag with Dropdown */}
            <div className="shrink-0 relative">
                <button
                    onClick={() => canChangeRole && setShowRoleMenu(!showRoleMenu)}
                    className={`px-3 py-1 text-xs font-medium rounded ${roleStyle.bgColor} ${roleStyle.textColor} ${canChangeRole ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}`}
                    disabled={!canChangeRole}
                >
                    {roleStyle.text}
                    {canChangeRole && <span className="ml-1">▼</span>}
                </button>

                {/* Dropdown Menu */}
                {showRoleMenu && canChangeRole && (
                    <div className="absolute right-0 mt-2 w-32 bg-white border-2 border-black rounded-lg shadow-lg z-10">
                        <button
                            onClick={() => handleRoleChange('admin')}
                            className="w-full text-left px-4 py-2 text-sm hover:bg-purple-50 rounded-t-lg"
                        >
                            Make Admin
                        </button>
                        <button
                            onClick={() => handleRoleChange('member')}
                            className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 rounded-b-lg"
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
