import React, { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { userService } from '../../services/userService';
import { updateProfile } from 'firebase/auth';
import { auth } from '../../config/firebaseConfig';
import { toast } from 'react-hot-toast';

interface ProfileEditModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const ProfileEditModal: React.FC<ProfileEditModalProps> = ({ isOpen, onClose }) => {
    const { user } = useAuthStore();
    const [displayName, setDisplayName] = useState(user?.displayName || '');
    const [saving, setSaving] = useState(false);

    if (!isOpen || !user) return null;

    const handleSave = async () => {
        if (!displayName.trim()) {
            toast.error('Display name cannot be empty');
            return;
        }

        setSaving(true);
        try {
            // Update Firestore
            await userService.updateUser(user.uid, {
                displayName: displayName.trim()
            });

            // Update Firebase Auth Profile
            if (auth.currentUser) {
                await updateProfile(auth.currentUser, {
                    displayName: displayName.trim()
                });

                // Force refresh user in auth store
                await useAuthStore.getState().refreshUser();
            }

            toast.success('Profile updated successfully!');
            onClose();
        } catch (error: any) {
            console.error('Error updating profile:', error);
            toast.error(`Failed to update: ${error.message}`);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50 ">
            <div className="bg-white rounded-lg w-full max-w-md mx-4 overflow-hidden border-2 border-gray-200">
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-900">Edit Profile</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 text-2xl font-bold w-8 h-8 flex items-center justify-center"
                    >
                        ×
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
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Display Name
                        </label>
                        <input
                            type="text"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-gray-500"
                            placeholder="Enter your display name"
                        />
                    </div>
                </div>

                {/* Email (read-only) */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 px-6">
                        Email
                    </label>
                    <div className="px-6 pb-6">
                        <input
                            type="email"
                            value={user.email || ''}
                            disabled
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
                        />
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className={`px-6 py-2 bg-gray-800 text-white rounded-lg transition-colors ${saving ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-700'
                            }`}
                    >
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProfileEditModal;
