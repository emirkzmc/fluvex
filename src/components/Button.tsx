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
    const baseStyles = " font-semibold rounded-md transition-all disabled:opacity-50 disabled:cursor-not-allowed";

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
            className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
        >
            {children}
        </button>
    );
};

export default Button;
