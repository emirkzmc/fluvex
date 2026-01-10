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
}

const Input: React.FC<InputProps> = ({
    type,
    name,
    placeholder,
    value,
    onChange,
    required = false,
    disabled = false,
    maxLength
}) => {
    return (
        <div>
            <input
                type={type}
                name={name}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                required={required}
                disabled={disabled}
                maxLength={maxLength}
                className=" w-full px-5 py-3 border-2 border-[#B2B2B2] rounded-[5px] focus:outline-none focus:ring-1 focus:ring-gray-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            />
        </div>
    );
};

export default Input;
