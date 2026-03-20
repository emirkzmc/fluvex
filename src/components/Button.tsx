import React from 'react';

interface ButtonProps {
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    loading?: boolean;
    children: React.ReactNode;
    variant?: 'primary' | 'secondary' | 'bonus';
    size?: 'sm' | 'md' | 'lg';
    onClick?: () => void;
    className?: string;
}

const Button: React.FC<ButtonProps> = ({
    type = 'button',
    disabled = false,
    loading = false,
    children,
    variant = 'primary',
    size = 'md',
    onClick,
    className = ''
}) => {
    const baseStyles = "relative font-semibold rounded-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-2 active:scale-[0.97]";

    const sizeStyles = {
        sm: "py-2 px-3 text-sm",
        md: "py-3 px-5 text-base",
        lg: "py-4 px-6 text-lg"
    };

    const variantStyles = {
        primary: "bg-gray-700 hover:bg-[#25252A]/85 text-white cursor-pointer w-full",
        secondary: "bg-white border-2 border-gray-300 hover:border-gray-400 text-gray-800 cursor-pointer",
        bonus: "bg-[#CECECE] hover:bg-[#CECECE]/85 text-gray-800 cursor-pointer shadow-[5px_5px_4px_rgba(0,0,0,0.25)]"
    };

    return (
        <button
            type={type}
            disabled={disabled || loading}
            onClick={onClick}
            aria-busy={loading}
            aria-disabled={disabled || loading}
            className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
        >
            <span className={`inline-flex items-center justify-center gap-2 ${loading ? 'opacity-0' : ''}`}>
                {children}
            </span>
            {loading && (
                <span className="absolute inset-0 flex items-center justify-center">
                    <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                </span>
            )}
        </button>
    );
};

export default Button;
