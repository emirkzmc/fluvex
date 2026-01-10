import { create } from 'zustand';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth } from '../config/firebaseConfig';
import { authService } from '../services/authService';
import toast from 'react-hot-toast';

interface AuthState {
    user: FirebaseUser | null;
    loading: boolean;
    initialized: boolean;
    error: string | null;

    signUp: (email: string, password: string, displayName: string) => Promise<void>;
    signIn: (email: string, password: string) => Promise<void>;
    signOut: () => Promise<void>;
    initAuth: () => void;
    clearError: () => void;
    refreshUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    loading: false,
    initialized: false,
    error: null,

    signUp: async (email: string, password: string, displayName: string) => {
        set({ loading: true, error: null });

        try {
            await authService.signUp({ email, password, displayName });
            toast.success('Account created! Please check your email inbox (and spam folder) to verify your account before logging in.', {
                duration: 6000
            });
        } catch (error: any) {
            const errorMessage = error.message || 'Failed to create account';
            set({ error: errorMessage });
            toast.error(errorMessage, {
                duration: 5000
            });
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    signIn: async (email: string, password: string) => {
        set({ loading: true, error: null });

        try {
            await authService.signIn({ email, password });
            toast.success('Logged in successfully!');
        } catch (error: any) {
            const errorMessage = error.message || 'Failed to log in';
            set({ error: errorMessage });
            toast.error(errorMessage);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    signOut: async () => {
        set({ loading: true, error: null });

        try {
            await authService.signOut();
            set({ user: null });
            toast.success('Logged out successfully');
        } catch (error: any) {
            const errorMessage = error.message || 'Failed to log out';
            set({ error: errorMessage });
            toast.error(errorMessage);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    initAuth: () => {
        onAuthStateChanged(auth, (user) => {
            set({ user, initialized: true });
        });
    },

    clearError: () => {
        set({ error: null });
    },

    refreshUser: async () => {
        if (auth.currentUser) {
            await auth.currentUser.reload();
            set({ user: { ...auth.currentUser } });
        }
    },
}));

