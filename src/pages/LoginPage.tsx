import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useAuthForm } from '../hooks/useAuthForm';
import { useTeamStore } from '../stores/teamStore';
import GeometricBackground from '../components/backgrounds/GeometricBackground';
import Logo from '../components/backgrounds/Logo';
import Input from '../components/Input';
import Button from '../components/Button';

const LoginPage: React.FC = () => {
    const { signIn, loading, user } = useAuthStore();
    const { teams, subscribeToTeams } = useTeamStore();
    const navigate = useNavigate();

    const handleLogin = async (email: string, password: string) => {
        try {
            await signIn(email, password);
        } catch (error: any) {
            console.error('Login failed:', error);
        }
    };

    // Subscribe to teams when user logs in
    useEffect(() => {
        if (user && !loading) {
            const unsubscribe = subscribeToTeams(user.uid);
            return () => unsubscribe();
        }
    }, [user, loading, subscribeToTeams]);

    // Navigate based on team status after login
    // Wait for teams to be loaded (null means not loaded yet, [] means loaded but no teams)
    useEffect(() => {
        if (user && !loading && teams !== null) {
            // Small delay to ensure state is fully updated
            const timer = setTimeout(() => {
                if (teams.length > 0) {
                    navigate('/board', { replace: true });
                } else {
                    navigate('/join-team', { replace: true });
                }
            }, 200);
            
            return () => clearTimeout(timer);
        }
    }, [user, loading, teams, navigate]);

    const { formData, handleChange, handleSubmit } = useAuthForm({
        onSubmit: handleLogin,
        requireDisplayName: false
    });

    const inputFields = [
        { type: 'email', name: 'email', placeholder: 'E-mail' },
        { type: 'password', name: 'password', placeholder: 'Password' }
    ];

    return (
        <div className="min-h-screen bg-gray-100 relative overflow-hidden flex items-center justify-center">
            <GeometricBackground />
            <Logo />
            <div className="relative bg-white rounded-lg shadow-2xl p-10 w-full max-w-md">
                <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">Log In</h1>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {inputFields.map(field => (
                        <Input
                            key={field.name}
                            type={field.type}
                            name={field.name}
                            placeholder={field.placeholder}
                            value={formData[field.name as keyof typeof formData] || ''}
                            onChange={handleChange}
                            required
                            disabled={loading}
                        />
                    ))}

                    <Button type="submit" disabled={loading}>
                        {loading ? 'Logging In...' : 'Log In'}
                    </Button>
                </form>

                <p className="text-center text-sm text-gray-600 mt-6">
                    Don't have an account?{' '}
                    <Link to="/register" className="text-gray-800 font-semibold hover:underline">
                        Register
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default LoginPage;
