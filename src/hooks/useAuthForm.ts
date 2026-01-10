import { useState, type FormEvent, type ChangeEvent } from 'react';

interface UseAuthFormOptions {
    onSubmit: (email: string, password: string, displayName?: string) => void | Promise<void>;
    requireDisplayName?: boolean;
}

interface FormData {
    email: string;
    password: string;
    displayName?: string;
}

export const useAuthForm = ({ onSubmit, requireDisplayName = false }: UseAuthFormOptions) => {
    const [formData, setFormData] = useState<FormData>({
        email: '',
        password: '',
        ...(requireDisplayName && { displayName: '' })
    });

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        await onSubmit(formData.email, formData.password, formData.displayName);
    };

    return {
        formData,
        handleChange,
        handleSubmit
    };
};
