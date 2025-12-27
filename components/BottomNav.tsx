import React from 'react';
import { Map, BookOpen, Timer, Trophy } from 'lucide-react';
import { ViewState } from '../types';

interface BottomNavProps {
    currentView: ViewState;
    currentTab: 'path' | 'practice' | 'mock';
    onNav: (view: ViewState, tab?: 'path' | 'practice' | 'mock') => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentView, currentTab, onNav }) => {
    return (
        <div className="fixed bottom-0 w-full bg-white dark:bg-brand-darkCard border-t-2 border-gray-200 dark:border-gray-700 flex justify-around py-3 px-2 z-30 max-w-5xl mx-auto left-0 right-0 shadow-[0_-5px_10px_rgba(0,0,0,0.05)]">
            <button 
                onClick={() => onNav(ViewState.DASHBOARD, 'path')} 
                className={`flex flex-col items-center w-16 py-1 rounded-xl transition-colors ${currentView === ViewState.DASHBOARD && currentTab === 'path' ? 'text-brand-goldDark bg-brand-gold/10' : 'text-gray-400 dark:text-gray-500'}`}
            >
                <Map size={24} />
                <span className="text-xs font-bold mt-1">Path</span>
            </button>
            <button 
                onClick={() => onNav(ViewState.DASHBOARD, 'practice')} 
                className={`flex flex-col items-center w-16 py-1 rounded-xl transition-colors ${currentView === ViewState.DASHBOARD && currentTab === 'practice' ? 'text-brand-blue bg-blue-50 dark:bg-blue-900/20' : 'text-gray-400 dark:text-gray-500'}`}
            >
                <BookOpen size={24} />
                <span className="text-xs font-bold mt-1">Practice</span>
            </button>
            <button 
                onClick={() => onNav(ViewState.DASHBOARD, 'mock')} 
                className={`flex flex-col items-center w-16 py-1 rounded-xl transition-colors ${currentView === ViewState.DASHBOARD && currentTab === 'mock' ? 'text-brand-red bg-red-50 dark:bg-red-900/20' : 'text-gray-400 dark:text-gray-500'}`}
            >
                <Timer size={24} />
                <span className="text-xs font-bold mt-1">Mock</span>
            </button>
            <button 
                onClick={() => onNav(ViewState.LEADERBOARD)} 
                className={`flex flex-col items-center w-16 py-1 rounded-xl transition-colors ${currentView === ViewState.LEADERBOARD ? 'text-brand-accent bg-orange-50 dark:bg-orange-900/20' : 'text-gray-400 dark:text-gray-500'}`}
            >
                <Trophy size={24} />
                <span className="text-xs font-bold mt-1">Rank</span>
            </button>
        </div>
    );
};