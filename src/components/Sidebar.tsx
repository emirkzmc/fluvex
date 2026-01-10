import React from 'react';
import { Link, useLocation } from 'react-router-dom';

interface MenuItem {
    iconPath: string;
    label: string;
    path: string;
}

const Sidebar: React.FC = () => {
    const location = useLocation();

    const menuItems: MenuItem[] = [
        { iconPath: '/Repo.svg', label: 'Repository', path: '/repository' },
        { iconPath: '/Board.svg', label: 'Boards', path: '/board' },
        { iconPath: '/Teams.svg', label: 'Teams', path: '/teams' }
    ];

    const isActive = (path: string) => location.pathname === path;

    return (
        <aside className="w-28 bg-white border-r border-gray-200 flex flex-col items-center py-">
            {menuItems.map((item) => (
                <Link
                    key={item.path}
                    to={item.path}
                    className={`
                        w-full flex flex-col items-center justify-center py-10  px-2
                        transition-all duration-200
                        ${isActive(item.path)
                            ? 'bg-gray-100 border-t-2 border-b-2 border-black'
                            : 'hover:bg-gray-50'
                        }
                    `}
                >
                    <div className={`mb-2 ${isActive(item.path) ? 'opacity-100' : 'opacity-60'}`}>
                        <img 
                            src={item.iconPath} 
                            alt={item.label}
                            className="w-8 h-8"
                            style={{
                                filter: isActive(item.path) ? 'none' : 'opacity(0.6)'
                            }}
                        />
                    </div>
                    <span className={`
                        text-xs font-medium text-center
                        ${isActive(item.path) ? 'text-gray-900' : 'text-gray-600'}
                    `}>
                        {item.label}
                    </span>
                </Link>
            ))}
        </aside>
    );
};

export default Sidebar;
