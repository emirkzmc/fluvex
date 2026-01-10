import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useAuthForm } from '../hooks/useAuthForm';
import GeometricBackground from '../components/backgrounds/GeometricBackground';
import Logo from '../components/backgrounds/Logo';
import Input from '../components/Input';
import Button from '../components/Button';

const RegisterPage: React.FC = () => {
    const { signUp, loading } = useAuthStore();
    const navigate = useNavigate();

    const handleRegister = async (email: string, password: string, displayName?: string) => {
        try {
            if (email && password && displayName) {
                await signUp(email, password, displayName);
                // User will be redirected to login after email verification
                navigate('/login', { replace: true });
            } else {
                console.error('All fields are required');
            }
        } catch (error) {
            // Error is already handled in store with toast
            console.error('Registration failed:', error);
            // Don't navigate on error
        }
    };

    const { formData, handleChange, handleSubmit } = useAuthForm({
        onSubmit: handleRegister,
        requireDisplayName: true
    });

    const inputFields = [
        { type: 'text', name: 'displayName', placeholder: 'Full Name' },
        { type: 'email', name: 'email', placeholder: 'E-mail' },
        { type: 'password', name: 'password', placeholder: 'Password' }
    ];

    return (
        <div className="min-h-screen bg-gray-100 relative overflow-hidden flex items-center justify-center">
            <GeometricBackground />
            <Logo />

            {/* Register Card */}
            <div className="relative bg-white rounded-lg shadow-2xl p-10 w-full max-w-md">
                <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">Create Account</h1>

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
                        {loading ? 'Creating Account...' : 'Sign Up'}
                    </Button>
                </form>

                <p className="text-center text-sm text-gray-600 mt-6">
                    Already have an account?{' '}
                    <Link to="/login" className="text-gray-800 font-semibold hover:underline">
                        Log In
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default RegisterPage;
