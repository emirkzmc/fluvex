import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut as firebaseSignOut,
    updateProfile,
    sendEmailVerification
} from 'firebase/auth';
import { auth } from '../config/firebaseConfig';
import { userService } from './userService';

interface SignUpParams {
    email: string;
    password: string;
    displayName: string;
}

interface SignInParams {
    email: string;
    password: string;
}

class AuthService {
    async signUp({ email, password, displayName }: SignUpParams): Promise<void> {
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);

            if (userCredential.user) {
                await updateProfile(userCredential.user, {
                    displayName
                });

                await userService.createUser(userCredential.user.uid, email, displayName);

                try {
                    await sendEmailVerification(userCredential.user, {
                        handleCodeInApp: false,
                        url: window.location.origin + '/login'
                    });
                } catch (emailError: any) {
                    console.error('Email verification error:', emailError);
                    throw new Error('Account created but failed to send verification email. Please try logging in and request a new verification email.');
                }
            }
        } catch (error: any) {
            throw new Error(this.getErrorMessage(error.code));
        }
    }

    async signIn({ email, password }: SignInParams): Promise<void> {
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);

            if (!userCredential.user.emailVerified) {
                await firebaseSignOut(auth);
                throw new Error('Please verify your email address before logging in. Check your inbox (and spam folder) for the verification link.');
            }

            try {
                const firestoreUser = await userService.getUser(userCredential.user.uid);

                if (!firestoreUser) {
                    await userService.createUser(
                        userCredential.user.uid,
                        userCredential.user.email || email,
                        userCredential.user.displayName || email.split('@')[0]
                    );
                }
            } catch (firestoreError) {
                try {
                    await userService.createUser(
                        userCredential.user.uid,
                        userCredential.user.email || email,
                        userCredential.user.displayName || email.split('@')[0]
                    );
                } catch (createError) {
                    console.error('Failed to create user document:', createError);
                    await firebaseSignOut(auth);
                    throw new Error('Account exists in authentication but failed to create user profile. Please contact support.');
                }
            }
        } catch (error: any) {
            if (error.message && !error.code) {
                throw error;
            }
            const errorCode = error.code || error.error?.code || '';
            throw new Error(this.getErrorMessage(errorCode));
        }
    }

    async signOut(): Promise<void> {
        try {
            await firebaseSignOut(auth);
        } catch (error: any) {
            throw new Error('Failed to sign out');
        }
    }

    async deleteAccount(): Promise<void> {
        const user = auth.currentUser;
        if (!user) return;

        try {
            const userDoc = await userService.getUser(user.uid);
            const teamIds = userDoc?.teamIds || [];

            if (teamIds.length > 0) {
                try {
                    const { FirebaseTeamRepository } = await import('../repositories/firebase/FirebaseTeamRepository');
                    const teamRepo = new FirebaseTeamRepository();

                    for (const teamId of teamIds) {
                        await teamRepo.removeMember(teamId, user.uid);
                    }
                } catch (teamError) {
                    console.error("Failed to clean up teams:", teamError);
                    throw new Error("Failed to remove user from teams. Please try again or contact support.");
                }
            }

            await userService.deleteFirestoreUserData(user.uid);

            await user.delete();

        } catch (error: any) {
            console.error("Delete Account Error:", error);
            if (error.code === 'auth/requires-recent-login') {
                throw new Error('Please log out and log in again to delete your account.');
            }
            throw new Error(error.message || 'Failed to delete account');
        }
    }

    private getErrorMessage(errorCode: string): string {
        switch (errorCode) {
            case 'auth/email-already-in-use':
                return 'This email is already registered';
            case 'auth/invalid-email':
                return 'Invalid email address';
            case 'auth/operation-not-allowed':
                return 'Operation not allowed';
            case 'auth/weak-password':
                return 'Password is too weak';
            case 'auth/user-disabled':
                return 'This account has been disabled';
            case 'auth/user-not-found':
                return 'No account found with this email';
            case 'auth/wrong-password':
                return 'Incorrect password';
            case 'auth/invalid-credential':
                return 'Invalid email or password';
            case 'auth/too-many-requests':
                return 'Too many failed login attempts. Please try again later.';
            case 'auth/network-request-failed':
                return 'Network error. Please check your internet connection.';
            case 'auth/internal-error':
                return 'An internal error occurred. Please try again.';
            default:
                if (errorCode) {
                    console.error('Unhandled error code:', errorCode);
                }
                return 'An error occurred. Please try again';
        }
    }
}

export const authService = new AuthService();
