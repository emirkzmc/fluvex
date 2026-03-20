import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { userService } from '../../services/userService';
import { toast } from 'react-hot-toast';

interface ProfileEditModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const ProfileEditModal: React.FC<ProfileEditModalProps> = ({ isOpen, onClose }) => {
    const { user } = useAuthStore();
    const [displayName, setDisplayName] = useState(user?.displayName || '');
    const [saving, setSaving] = useState(false);

    // ESC to close
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !saving) onClose();
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
        }
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isOpen, saving, onClose]);

    if (!isOpen || !user) return null;

    const handleSave = async () => {
        if (!displayName.trim()) {
            toast.error('Display name cannot be empty');
            return;
        }

        setSaving(true);
        try {
            // Update Backend User Service
            await userService.updateUser(user.id, {
                displayName: displayName.trim()
            });

            // Force refresh user in auth store
            await useAuthStore.getState().refreshUser();

            toast.success('Profile updated successfully!');
            onClose();
        } catch (error) {
            console.error('Error updating profile:', error);
            const errorMessage = error instanceof Error ? error.message : String(error);
            toast.error(`Failed to update: ${errorMessage}`);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn"
            onClick={!saving ? onClose : undefined}
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-edit-title"
        >
            <div
                className="bg-white rounded-xl w-full max-w-md mx-4 overflow-hidden border border-gray-200 shadow-2xl animate-slideUp"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-gray-200">
                    <h2 id="profile-edit-title" className="text-xl font-bold text-gray-900">Edit Profile</h2>
                    <button
                        onClick={onClose}
                        disabled={saving}
                        className="text-gray-400 hover:text-gray-600 w-8 h-8 flex items-center justify-center rounded-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
                        aria-label="Close"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-6">
                    {/* Avatar Display (Initials Only) */}
                    <div className="flex flex-col items-center gap-4">
                        <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                            <span className="text-3xl font-bold text-gray-600">
                                {displayName.charAt(0).toUpperCase()}
                            </span>
                        </div>
                    </div>

                    {/* Display Name */}
                    <div>
                        <label htmlFor="profile-display-name" className="block text-sm font-medium text-gray-700 mb-2">
                            Display Name
                        </label>
                        <input
                            id="profile-display-name"
                            type="text"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-1 focus:border-gray-400 transition-all duration-200 hover:border-gray-400"
                            placeholder="Enter your display name"
                        />
                    </div>

                    {/* Email (read-only) */}
                    <div>
                        <label htmlFor="profile-email" className="block text-sm font-medium text-gray-700 mb-2">
                            Email
                        </label>
                        <input
                            id="profile-email"
                            type="email"
                            value={user.email || ''}
                            disabled
                            className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
                        />
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
                    <button
                        onClick={onClose}
                        disabled={saving}
                        className="px-6 py-2.5 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-1"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className={`px-6 py-2.5 bg-gray-800 text-white rounded-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-1 ${saving ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-700 active:scale-[0.97]'
                            }`}
                    >
                        {saving ? (
                            <span className="inline-flex items-center gap-2">
                                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Saving...
                            </span>
                        ) : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProfileEditModal;
