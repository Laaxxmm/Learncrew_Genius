import React from 'react';
import { LeaderboardEntry } from '../types';
import { MOCK_LEADERBOARD } from '../constants';
import { ArrowLeft, Shield } from 'lucide-react';

interface LeaderboardProps {
    currentXp: number;
    onBack: () => void;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ currentXp, onBack }) => {
    const sortedList = MOCK_LEADERBOARD.map(u => u.isUser ? {...u, xp: currentXp} : u)
                        .sort((a, b) => b.xp - a.xp)
                        .map((u, i) => ({...u, rank: i + 1}));

    return (
        <div className="min-h-screen bg-white dark:bg-brand-darkBg max-w-3xl mx-auto transition-colors duration-300 pb-24">
            <div className="p-4 border-b-2 border-gray-200 dark:border-gray-700 flex items-center sticky top-0 bg-white dark:bg-brand-darkBg z-10">
                <button onClick={onBack} className="mr-4 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-xl"><ArrowLeft /></button>
                <h1 className="font-bold text-xl text-gray-700 dark:text-white">Diamond League</h1>
            </div>
            
            <div className="p-6 flex flex-col items-center bg-brand-gold/10 dark:bg-brand-gold/5 pb-10 border-b-2 border-brand-gold/20">
                 <Shield size={64} className="text-brand-goldDark mb-2" fill="#FFD700" />
                 <h2 className="font-bold text-gray-700 dark:text-white text-lg">Top Students this week</h2>
                 <p className="text-sm text-gray-500 dark:text-gray-400">Compete with others preparing for exams</p>
            </div>

            <div className="px-4 -mt-6">
                <div className="bg-white dark:bg-brand-darkCard rounded-2xl border-2 border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
                    {sortedList.map((entry) => (
                        <div 
                            key={entry.rank} 
                            className={`flex items-center p-4 border-b dark:border-gray-700 last:border-0 
                                ${entry.isUser ? 'bg-brand-cream dark:bg-brand-gold/10 border-l-4 border-l-brand-gold' : 'bg-white dark:bg-brand-darkCard'}
                            `}
                        >
                            <div className={`w-8 font-bold text-lg 
                                ${entry.rank === 1 ? 'text-brand-goldDark' : 
                                  entry.rank === 2 ? 'text-gray-400' : 
                                  entry.rank === 3 ? 'text-brand-accent' : 'text-gray-600 dark:text-gray-500'}
                            `}>
                                {entry.rank}
                            </div>
                            <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 mx-4 flex items-center justify-center font-bold text-gray-500 overflow-hidden">
                                {entry.isUser ? (
                                    <div className="bg-brand-blue w-full h-full flex items-center justify-center text-white">You</div>
                                ) : (
                                    entry.name.charAt(0)
                                )}
                            </div>
                            <div className="flex-1 font-bold text-gray-700 dark:text-gray-200">
                                {entry.name} {entry.isUser && "(You)"}
                            </div>
                            <div className="font-bold text-gray-600 dark:text-gray-400">
                                {entry.xp} XP
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};