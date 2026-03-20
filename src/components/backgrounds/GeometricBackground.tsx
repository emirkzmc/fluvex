import React from 'react';

const GeometricBackground: React.FC = () => {
    return (
        <div className="absolute inset-0 bg-linear-to-br from-gray-50 via-gray-100 to-slate-100" aria-hidden="true">
            <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-gray-200 opacity-40 animate-blob" />

            <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] rounded-full bg-slate-200 opacity-30 animate-blob animation-delay-2000" />

            <div className="absolute top-40 left-20 w-32 h-32 rounded-full bg-gray-300 opacity-50 animate-blob animation-delay-4000" />

            <div className="absolute top-1/3 right-10 w-40 h-40 bg-slate-200 opacity-30 rotate-45" />

            <div className="absolute bottom-40 right-32 w-24 h-24 rounded-full bg-gray-200 opacity-40 animate-blob animation-delay-2000" />

            <div
                className="absolute inset-0 opacity-[0.02]"
                style={{
                    backgroundImage: `
                        linear-gradient(0deg, transparent 48%, rgba(0, 0, 0, .03) 49%, rgba(0, 0, 0, .03) 51%, transparent 52%),
                        linear-gradient(90deg, transparent 48%, rgba(0, 0, 0, .03) 49%, rgba(0, 0, 0, .03) 51%, transparent 52%)
                    `,
                    backgroundSize: '60px 60px'
                }}
            />
        </div>
    );
};

export default GeometricBackground;
