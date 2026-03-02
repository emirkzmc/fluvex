import React from 'react';
import Button from '../Button';
import Input from '../Input';

interface CreateNoteModalProps {
    isOpen: boolean;
    title: string;
    content: string;
    loading: boolean;
    onClose: () => void;
    onTitleChange: (value: string) => void;
    onContentChange: (value: string) => void;
    onSubmit: (e: React.FormEvent) => void;
}

const CreateNoteModal: React.FC<CreateNoteModalProps> = ({
    isOpen,
    title,
    content,
    loading,
    onClose,
    onTitleChange,
    onContentChange,
    onSubmit,
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl p-6 m-4 max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Create Note</h2>

                <form onSubmit={onSubmit} className="space-y-4">
                    <div>
                        <Input
                            type="text"
                            name="title"
                            placeholder="Note Title *"
                            value={title}
                            onChange={(e) => onTitleChange(e.target.value)}
                            required
                            disabled={loading}
                        />
                    </div>

                    <div>
                        <textarea
                            name="content"
                            placeholder="Note Content"
                            value={content}
                            onChange={(e) => onContentChange(e.target.value)}
                            disabled={loading}
                            rows={12}
                            className="w-full px-5 py-3 border-2 border-[#B2B2B2] rounded-[5px] focus:outline-none focus:ring-1 focus:ring-gray-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed resize-none"
                        />
                    </div>

                    <div className="flex gap-3 pt-4">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={onClose}
                            disabled={loading}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading || !title.trim()}
                            className="flex-1"
                        >
                            {loading ? 'Creating...' : 'Create'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateNoteModal;
