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
        <fieldset className="space-y-1 max-h-40 overflow-y-auto border border-gray-200 rounded-lg p-2 custom-scrollbar" disabled={disabled}>
            <legend className="sr-only">Assign team members</legend>
            {members.length === 0 ? (
                <p className="text-sm text-gray-500 italic px-2 py-1">No other members in team</p>
            ) : (
                members.map(member => {
                    const isSelected = selectedIds.includes(member.id);
                    return (
                        <label
                            key={member.id}
                            className={`flex items-center gap-3 p-2 rounded-md cursor-pointer transition-all duration-150
                                ${isSelected ? 'bg-gray-100' : 'hover:bg-gray-50'}
                            `}
                        >
                            <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => onToggle(member.id)}
                                disabled={disabled}
                                className="w-4 h-4 text-gray-800 border-gray-300 rounded focus:ring-gray-500 accent-gray-700 cursor-pointer"
                            />

                            <div className={`w-8 h-8 rounded-full flex items-center justify-center overflow-hidden shrink-0 transition-colors duration-150 ${isSelected ? 'bg-gray-700' : 'bg-gray-200'}`}>
                                {member.photoURL ? (
                                    <img src={member.photoURL} alt={member.displayName} className="w-full h-full object-cover" />
                                ) : (
                                    <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-gray-600'}`}>
                                        {(member.displayName || 'U').charAt(0).toUpperCase()}
                                    </span>
                                )}
                            </div>

                            <span className={`text-sm font-medium transition-colors duration-150 ${isSelected ? 'text-gray-900' : 'text-gray-700'}`}>
                                {member.displayName || 'Unknown User'}
                            </span>
                        </label>
                    );
                })
            )}
        </fieldset>
    );
};

export default AssigneeSelector;
