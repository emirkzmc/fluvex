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
        <aside className="w-20 bg-white border-r border-gray-200 flex flex-col items-center ">
            <nav aria-label="Main navigation" className="w-full flex flex-col">
                {menuItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        aria-current={isActive(item.path) ? 'page' : undefined}
                        className={`
                            w-full flex flex-col items-center justify-center py-6 px-2
                            transition-all duration-200
                            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-inset
                            ${isActive(item.path)
                                ? 'bg-gray-100 border-r-[3px] border-gray-800'
                                : 'hover:bg-gray-50 border-r-[3px] border-transparent'
                            }
                        `}
                    >
                        <div className={`mb-1.5 transition-opacity duration-200 ${isActive(item.path) ? 'opacity-100' : 'opacity-50 group-hover:opacity-70'}`}>
                            <img 
                                src={item.iconPath} 
                                alt=""
                                aria-hidden="true"
                                className="w-6 h-6"
                                style={{
                                    filter: isActive(item.path) ? 'none' : 'opacity(0.6)'
                                }}
                            />
                        </div>
                        <span className={`
                            text-xs font-medium text-center transition-colors duration-200
                            ${isActive(item.path) ? 'text-gray-900' : 'text-gray-500'}
                        `}>
                            {item.label}
                        </span>
                    </Link>
                ))}
            </nav>
        </aside>
    );
};

export default Sidebar;
