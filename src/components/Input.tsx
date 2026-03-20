import React, { type ChangeEvent } from 'react';

interface InputProps {
    type: string;
    name: string;
    placeholder: string;
    value: string;
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
    required?: boolean;
    disabled?: boolean;
    maxLength?: number;
    label?: string;
    error?: string;
    className?: string;
}

const Input: React.FC<InputProps> = ({
    type,
    name,
    placeholder,
    value,
    onChange,
    required = false,
    disabled = false,
    maxLength,
    label,
    error,
    className = ''
}) => {
    const inputId = `input-${name}`;

    return (
        <div className={className}>
            {label && (
                <label htmlFor={inputId} className="block text-sm font-medium text-gray-700 mb-1.5">
                    {label}
                    {required && <span className="text-red-500 ml-0.5">*</span>}
                </label>
            )}
            <input
                id={inputId}
                type={type}
                name={name}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                required={required}
                disabled={disabled}
                maxLength={maxLength}
                aria-invalid={!!error}
                aria-describedby={error ? `${inputId}-error` : undefined}
                className={`w-full px-5 py-3 border-2 rounded-[5px] transition-all duration-200
                    disabled:opacity-50 disabled:cursor-not-allowed
                    focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-1 focus:border-gray-400
                    ${error
                        ? 'border-red-400 focus:ring-red-300 focus:border-red-400'
                        : 'border-[#B2B2B2] hover:border-gray-400'
                    }`}
            />
            {error && (
                <p id={`${inputId}-error`} className="mt-1.5 text-sm text-red-500" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
};

export default Input;
