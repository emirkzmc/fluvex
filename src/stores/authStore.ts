import { create } from 'zustand';
import { authService } from '../services/authService';
import type { User } from '../types';
import toast from 'react-hot-toast';

interface AuthState {
    user: User | null;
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
            const user = await authService.getCurrentUser();
            set({ user });
            toast.success('Account created successfully!', { duration: 4000 });
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to create account';
            set({ error: errorMessage });
            toast.error(errorMessage, { duration: 5000 });
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    signIn: async (email: string, password: string) => {
        set({ loading: true, error: null });

        try {
            await authService.signIn({ email, password });
            const user = await authService.getCurrentUser();
            set({ user });
            toast.success('Logged in successfully!');
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to log in';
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
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to log out';
            set({ error: errorMessage });
            toast.error(errorMessage);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    initAuth: () => {
        // localStorage'da token varsa kullanıcı bilgisini getir
        const token = localStorage.getItem('token');
        if (!token) {
            set({ user: null, initialized: true });
            return;
        }

        authService.getCurrentUser()
            .then((user) => {
                set({ user, initialized: true });
            })
            .catch(() => {
                set({ user: null, initialized: true });
            });
    },

    clearError: () => {
        set({ error: null });
    },

    refreshUser: async () => {
        const user = await authService.getCurrentUser();
        set({ user });
    },
}));
