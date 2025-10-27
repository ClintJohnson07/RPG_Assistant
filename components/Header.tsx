import React from 'react';
import type { User } from 'firebase/auth';
import type { View } from '../types';
import { logOut } from '../services/firebaseService';

interface HeaderProps {
    activeView: View;
    setActiveView: (view: View) => void;
    user: User | null;
}

const NavButton: React.FC<{
    isActive: boolean;
    onClick: () => void;
    children: React.ReactNode;
}> = ({ isActive, onClick, children }) => {
    return (
        <button
            onClick={onClick}
            className={`px-4 py-2 text-sm md:text-base font-semibold rounded-md transition-colors duration-200 ${
                isActive
                    ? 'bg-brand-primary text-white shadow-md'
                    : 'text-brand-text-muted hover:bg-brand-surface hover:text-brand-primary-light'
            }`}
        >
            {children}
        </button>
    );
};

export const Header: React.FC<HeaderProps> = ({ activeView, setActiveView, user }) => {
    return (
        <header className="bg-brand-surface/50 backdrop-blur-sm sticky top-0 z-10 p-4 border-b border-white/10">
            <div className="container mx-auto flex justify-between items-center">
                <h1 className="text-xl md:text-3xl font-serif text-brand-primary-light">
                    RPG Assistant
                </h1>
                <div className="flex items-center gap-4">
                    <nav className="flex items-center space-x-2 md:space-x-4 bg-brand-bg p-1 rounded-lg">
                        <NavButton isActive={activeView === 'rules'} onClick={() => setActiveView('rules')}>
                            Rules Assistant
                        </NavButton>
                        <NavButton isActive={activeView === 'adventure'} onClick={() => setActiveView('adventure')}>
                            Adventure Spark
                        </NavButton>
                        <NavButton isActive={activeView === 'corpus'} onClick={() => setActiveView('corpus')}>
                            My Rulebooks
                        </NavButton>
                        <NavButton isActive={activeView === 'campaign'} onClick={() => setActiveView('campaign')}>
                            Campaign Notes
                        </NavButton>
                    </nav>
                    {user && (
                        <div className="flex items-center gap-3">
                            <span className="text-sm text-brand-text-muted hidden md:block">{user.email}</span>
                             <button
                                onClick={logOut}
                                className="px-3 py-2 text-sm font-semibold rounded-md bg-red-800/50 text-red-300 hover:bg-red-700/50 transition-colors"
                            >
                                Sign Out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};