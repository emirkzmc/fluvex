import React from 'react';
import type { User } from '../types';

interface AssigneeSelectorProps {
    members: User[];
    selectedIds: string[];
    onToggle: (userId: string) => void;
    disabled?: boolean;
}

const AssigneeSelector: React.FC<AssigneeSelectorProps> = ({ members, selectedIds, onToggle, disabled = false }) => {
    return (
        <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-200 rounded-md p-2">
            {members.length === 0 ? (
                <p className="text-sm text-gray-500 italic px-2">No other members in team</p>
            ) : (
                members.map(member => (
                    <label key={member.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer transition-colors">
                        <input
                            type="checkbox"
                            checked={selectedIds.includes(member.id)}
                            onChange={() => onToggle(member.id)}
                            disabled={disabled}
                            className="w-4 h-4 text-gray-800 border-gray-300 rounded focus:ring-gray-500"
                        />

                        {/* Avatar */}
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden shrink-0">
                            {member.photoURL ? (
                                <img src={member.photoURL} alt={member.displayName} className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-xs font-bold text-gray-600">
                                    {(member.displayName || 'U').charAt(0).toUpperCase()}
                                </span>
                            )}
                        </div>

                        {/* Name */}
                        <span className="text-sm text-gray-700 font-medium">
                            {member.displayName || 'Unknown User'}
                        </span>
                    </label>
                ))
            )}
        </div>
    );
};



export default AssigneeSelector;

