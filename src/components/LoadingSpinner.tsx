import React from 'react';

interface LoadingSpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const sizeMap = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-4',
    lg: 'w-12 h-12 border-4',
};

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = 'md', className = '' }) => {
    return (
        <div className={`flex items-center justify-center ${className}`} role="status" aria-label="Loading">
            <div className={`${sizeMap[size]} border-gray-300 border-t-gray-800 rounded-full animate-spin`} />
            <span className="sr-only">Loading...</span>
        </div>
    );
};

export default LoadingSpinner;
