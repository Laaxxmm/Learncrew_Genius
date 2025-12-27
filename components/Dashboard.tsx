
import React, { useState, useRef, useEffect } from 'react';
import { UserProfile, Subject } from '../types';
import { getSyllabusForExam, SUBJECT_TOPICS, SUBJECT_ICONS } from '../constants';
import { Button } from './Button';
import { Flame, Gem, Star, Lock, Target, Moon, Sun, Timer, PlayCircle, Unlock, Gift, ChevronDown, ChevronUp, ArrowDown, Flag, Calculator, Brain, BarChart, BookOpen, Shapes, Scale, Lightbulb, Sigma, Globe, Landmark, Monitor, Zap } from 'lucide-react';
import { Logo } from './Logo';
import confetti from 'canvas-confetti';

interface DashboardProps {
    user: UserProfile;
    activeTab: 'path' | 'practice' | 'mock';
    onStartLesson: (subject: Subject, topic: string, difficulty: 'Easy' | 'Medium' | 'Hard', context: 'DAILY' | 'PRACTICE') => void;
    onStartMock: () => void;
    onOpenGuidebook: (subject: Subject, topic: string) => void;
    onViewLeaderboard: () => void;
    onViewProfile: () => void;
    onViewKnowledgeBase: () => void;
    onToggleDarkMode: () => void;
    onClaimTreasure: (gems: number, xp: number) => void;
    onJumpLevel: (day: number) => void;
}

// Helper to render dynamic icons
const SubjectIcon = ({ subject, className, size }: { subject: Subject, className?: string, size?: number }) => {
    const iconName = SUBJECT_ICONS[subject];
    const props = { className, size: size || 24 };

    switch (iconName) {
        case 'Calculator': return <Calculator {...props} />;
        case 'Brain': return <Brain {...props} />;
        case 'BarChart': return <BarChart {...props} />;
        case 'BookOpen': return <BookOpen {...props} />;
        case 'Shapes': return <Shapes {...props} />;
        case 'Scale': return <Scale {...props} />;
        case 'Lightbulb': return <Lightbulb {...props} />;
        case 'Sigma': return <Sigma {...props} />;
        case 'Globe': return <Globe {...props} />;
        case 'Landmark': return <Landmark {...props} />;
        case 'Monitor': return <Monitor {...props} />;
        default: return <Target {...props} />;
    }
};

const MathBackground = () => (
    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-10 z-0 text-gray-300 dark:text-gray-700">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <pattern id="math-pattern" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
                <path d="M20 30 H40 M25 30 V50 M35 30 V50" stroke="currentColor" strokeWidth="2" fill="none" />
                <path d="M60 40 L65 50 L75 30 H85" stroke="currentColor" strokeWidth="2" fill="none" />
                <path d="M10 80 H20 M15 75 V85" stroke="currentColor" strokeWidth="2" fill="none" />
                <path d="M80 80 L90 60 L100 80 Z" stroke="currentColor" strokeWidth="2" fill="none" />
                <circle cx="50" cy="10" r="5" stroke="currentColor" strokeWidth="2" fill="none" />
                <path d="M10 10 V20 H20" stroke="currentColor" strokeWidth="2" fill="none" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#math-pattern)" />
        </svg>
    </div>
);

export const Dashboard: React.FC<DashboardProps> = ({ user, activeTab, onStartLesson, onStartMock, onOpenGuidebook, onViewLeaderboard, onViewProfile, onViewKnowledgeBase, onToggleDarkMode, onClaimTreasure, onJumpLevel }) => {
    const [previewLesson, setPreviewLesson] = useState<{
        subject: Subject,
        topic: string,
        difficulty: 'Easy' | 'Medium' | 'Hard',
        context: 'DAILY' | 'PRACTICE'
    } | null>(null);

    const [expandedSections, setExpandedSections] = useState({
        beginner: true,
        intermediate: false,
        advanced: false
    });

    const [treasure, setTreasure] = useState<{ gems: number, xp: number } | null>(null);
    const currentDayRef = useRef<HTMLDivElement>(null);
    const syllabus = getSyllabusForExam(user.exam);

    useEffect(() => {
        const progress = user.currentDay / user.totalDays;
        if (progress < 0.33) setExpandedSections(s => ({ ...s, beginner: true }));
        else if (progress < 0.66) setExpandedSections(s => ({ ...s, intermediate: true }));
        else setExpandedSections(s => ({ ...s, advanced: true }));
    }, [user.currentDay, user.totalDays]);

    const scrollToCurrent = () => {
        const progress = user.currentDay / user.totalDays;
        if (progress < 0.33) setExpandedSections(s => ({ ...s, beginner: true }));
        else if (progress < 0.66) setExpandedSections(s => ({ ...s, intermediate: true }));
        else setExpandedSections(s => ({ ...s, advanced: true }));

        setTimeout(() => {
            if (currentDayRef.current) {
                currentDayRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }, 100);
    };

    const toggleSection = (section: keyof typeof expandedSections) => {
        setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    const handleNodeClick = (
        subject: Subject,
        topic: string,
        difficulty: 'Easy' | 'Medium' | 'Hard',
        context: 'DAILY' | 'PRACTICE'
    ) => {
        setPreviewLesson({ subject, topic, difficulty, context });
    };

    const openTreasureChest = () => {
        const bonusGems = Math.floor(Math.random() * 50) + 10;
        const bonusXp = 100;
        setTreasure({ gems: bonusGems, xp: bonusXp });
        onClaimTreasure(bonusGems, bonusXp);
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#FFD700', '#FFF']
        });
    };

    const renderCurve = (days: number[]) => {
        // Fixed coordinate system: width 200px.
        // Left Node X: 50, Right Node X: 150.
        // Y Step: 100px (matched with node height 80 + margin 20).
        // Start Y: 40px (center of first node).
        const points = days.map((_, i) => {
            const x = (i % 2 === 0) ? 50 : 150;
            const y = i * 100 + 40;
            return { x, y };
        });

        // Build Path
        let d = `M ${points[0].x} ${points[0].y}`;
        for (let i = 0; i < points.length - 1; i++) {
            const curr = points[i];
            const next = points[i + 1];
            const midY = (curr.y + next.y) / 2;
            d += ` C ${curr.x} ${midY}, ${next.x} ${midY}, ${next.x} ${next.y}`;
        }

        // SVG Height matches exactly the content height
        const svgHeight = days.length * 100;

        return (
            <svg className="absolute top-0 left-0 w-full h-full pointer-events-none z-0" viewBox={`0 0 200 ${svgHeight}`} preserveAspectRatio="none">
                <path
                    d={d}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    className="text-gray-300 dark:text-gray-600"
                    strokeLinecap="round"
                    strokeDasharray="12 12"
                />
            </svg>
        );
    }

    const renderLevelSection = (level: 'Beginner' | 'Intermediate' | 'Advanced', colorClass: string, bgClass: string, days: number[]) => {
        const sectionKey = level.toLowerCase() as keyof typeof expandedSections;
        const isOpen = expandedSections[sectionKey];

        return (
            <div className={`w-full max-w-md mb-6 rounded-2xl border-2 ${colorClass.replace('text-', 'border-')} shadow-sm z-10 transition-all duration-300 relative`}>
                {/* Header - z-20 */}
                <button
                    onClick={() => toggleSection(sectionKey)}
                    className={`w-full p-4 flex items-center justify-between ${bgClass} ${colorClass} font-extrabold uppercase tracking-wider relative z-20 rounded-t-2xl ${!isOpen && 'rounded-b-2xl'}`}
                >
                    <span>{level} Level</span>
                    {isOpen ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
                </button>

                {/* Content */}
                {isOpen && (
                    <div className="bg-white/50 dark:bg-black/20 pt-6 pb-4 flex flex-col items-center relative rounded-b-2xl overflow-visible">

                        {/* Path Container - Fixed Width for perfect alignment */}
                        <div className="relative w-[200px] flex flex-col items-center">
                            {/* Background Curve */}
                            {days.length > 1 && renderCurve(days)}

                            {days.map((day, index) => {
                                const isTreasureDay = day % 7 === 0;
                                const isLocked = day > user.currentDay;
                                const isCurrent = day === user.currentDay;
                                const isCompleted = day < user.currentDay;

                                // Fixed Offset logic to match SVG (50px left/right from center)
                                const offsetStyle = { transform: `translateX(${index % 2 === 0 ? '-50px' : '50px'})` };

                                const subjectIndex = (day - 1) % syllabus.length;
                                const dailySubject = syllabus[subjectIndex];
                                const topics = SUBJECT_TOPICS[dailySubject] || ['General'];
                                const topicIndex = Math.floor((day - 1) / syllabus.length) % topics.length;
                                const dailyTopic = topics[topicIndex];

                                let difficulty: 'Easy' | 'Medium' | 'Hard' = 'Easy';
                                if (level === 'Intermediate') difficulty = 'Medium';
                                if (level === 'Advanced') difficulty = 'Hard';

                                const isFirstOfLevel = index === 0;
                                // Unlock first lesson of next level if current day is past previous levels
                                const canInteract = !isLocked || isFirstOfLevel;

                                if (isTreasureDay) {
                                    return (
                                        <div key={`chest-${day}`} className="relative mb-5 z-30" style={offsetStyle}>
                                            <button
                                                onClick={!isLocked && !isCompleted ? openTreasureChest : undefined}
                                                disabled={isLocked || isCompleted}
                                                className={`w-20 h-20 flex flex-col items-center justify-center transform transition-transform hover:scale-110
                                                ${isLocked ? 'opacity-50 grayscale' : 'animate-bounce-short'}
                                            `}
                                            >
                                                <Gift size={48} className={isCompleted ? "text-gray-400" : "text-brand-gold"} />
                                            </button>
                                        </div>
                                    )
                                }

                                return (
                                    <div key={day} ref={isCurrent ? currentDayRef : null} className="relative mb-5 z-30" style={offsetStyle}>

                                        {/* Jump Option */}
                                        {isFirstOfLevel && isLocked && (
                                            <div className="absolute -top-12 left-1/2 -translate-x-1/2 z-30 animate-bounce w-32 flex justify-center">
                                                <button
                                                    onClick={() => onJumpLevel(day)}
                                                    className="bg-brand-gold border-2 border-white text-brand-text text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1 hover:bg-yellow-400"
                                                >
                                                    <Zap size={12} /> Jump Here
                                                </button>
                                            </div>
                                        )}

                                        <div className="relative group">
                                            {isCurrent && (
                                                <>
                                                    <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-white dark:bg-brand-darkCard border-2 border-brand-gold text-brand-goldDark font-bold text-xs px-3 py-1 rounded-full animate-bounce shadow-sm whitespace-nowrap z-[100]">
                                                        START
                                                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white dark:bg-brand-darkCard border-r-2 border-b-2 border-brand-gold rotate-45"></div>
                                                    </div>
                                                    <div className={`absolute -inset-2 rounded-full opacity-75 animate-pulse ${difficulty === 'Easy' ? 'bg-green-200' : difficulty === 'Medium' ? 'bg-yellow-200' : 'bg-red-200'}`}></div>
                                                </>
                                            )}

                                            <button
                                                disabled={!canInteract}
                                                onClick={() => {
                                                    if (isFirstOfLevel && isLocked) {
                                                        onJumpLevel(day);
                                                    } else {
                                                        handleNodeClick(dailySubject, dailyTopic, difficulty, 'DAILY');
                                                    }
                                                }}
                                                className={`w-20 h-20 rounded-full flex flex-col items-center justify-center border-b-8 transition-all transform relative overflow-hidden
                                                  ${isCompleted ? 'bg-brand-gold border-brand-goldDark text-white' :
                                                        isCurrent ? 'bg-brand-red border-brand-redDark text-white scale-110 z-40' :
                                                            isFirstOfLevel ? 'bg-white border-4 border-dashed border-brand-gold text-brand-goldDark' :
                                                                'bg-gray-100 border-gray-300 text-gray-400 dark:bg-gray-800 dark:border-gray-900 dark:text-gray-500'}
                                                  ${canInteract ? 'active:translate-y-1 active:border-b-4 hover:scale-105 cursor-pointer' : 'cursor-default'}
                                              `}
                                            >
                                                {isCompleted ? <Star fill="white" size={32} /> :
                                                    isCurrent ? <Flag fill="currentColor" size={32} /> :
                                                        (isLocked && !isFirstOfLevel) ? (
                                                            <div className="relative">
                                                                <SubjectIcon subject={dailySubject} className="opacity-50" size={32} />
                                                                <div className="absolute -bottom-1 -right-1 bg-gray-200 rounded-full p-0.5 border border-gray-300">
                                                                    <Lock size={12} className="text-gray-500" />
                                                                </div>
                                                            </div>
                                                        ) :
                                                            <div className="text-center">
                                                                <SubjectIcon subject={dailySubject} className={isFirstOfLevel ? "text-brand-goldDark" : "text-gray-400"} size={28} />
                                                                <div className="font-extrabold text-[10px] mt-1">{day}</div>
                                                            </div>}
                                            </button>

                                            {/* Hover Popover - z-[100] ensures it stays on top of everything */}
                                            <div className="hidden group-hover:block absolute bottom-full mb-3 left-1/2 -translate-x-1/2 w-40 bg-gray-800 text-white text-xs rounded-xl p-3 z-[100] shadow-2xl text-center animate-fade-in pointer-events-none">
                                                <div className="font-bold text-brand-gold mb-1 uppercase tracking-wider">{dailySubject}</div>
                                                <div className="font-medium leading-tight">{dailyTopic}</div>
                                                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 rotate-45 w-3 h-3 bg-gray-800"></div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const renderPath = () => {
        const totalDays = Math.min(user.totalDays, 90);
        const beginnerDays = [];
        const intermediateDays = [];
        const advancedDays = [];

        for (let i = 1; i <= totalDays; i++) {
            const ratio = i / user.totalDays;
            if (ratio <= 0.33) beginnerDays.push(i);
            else if (ratio <= 0.66) intermediateDays.push(i);
            else advancedDays.push(i);
        }

        return (
            <div className="flex flex-col items-center space-y-4 pb-24 relative">
                <MathBackground />

                {/* Floating Scroll Button */}
                <button
                    onClick={scrollToCurrent}
                    className="fixed bottom-24 right-4 z-40 w-12 h-12 bg-brand-gold text-brand-text rounded-full shadow-xl flex items-center justify-center border-2 border-white animate-bounce-short active:scale-95"
                >
                    <ArrowDown size={24} />
                </button>

                <div className="bg-white dark:bg-brand-darkCard p-4 rounded-2xl border-2 border-brand-gold/30 w-full shadow-sm flex justify-between items-center relative z-10">
                    <div>
                        <p className="text-xs font-bold text-gray-400 uppercase">Current Day</p>
                        <p className="font-extrabold text-2xl text-brand-blue">{user.currentDay}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs font-bold text-gray-400 uppercase">Goal</p>
                        <p className="font-bold text-gray-700 dark:text-white">{user.totalDays} Days</p>
                    </div>
                </div>

                {renderLevelSection('Beginner', 'text-brand-greenDark', 'bg-green-50 dark:bg-green-900/30', beginnerDays)}
                {renderLevelSection('Intermediate', 'text-brand-goldDark', 'bg-yellow-50 dark:bg-yellow-900/30', intermediateDays)}
                {renderLevelSection('Advanced', 'text-brand-redDark', 'bg-red-50 dark:bg-red-900/30', advancedDays)}

                <div className="text-gray-400 text-sm font-bold mt-4">Complete days to unlock more!</div>
            </div>
        );
    };

    const renderPractice = () => {
        return (
            <div className="space-y-8 pb-20">
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-700 dark:text-white">Practice by Topic</h2>
                    <p className="text-gray-500 dark:text-gray-400">Focus on your weak areas specific to {user.exam}</p>
                </div>

                {syllabus.map((subject) => (
                    <div key={subject} className="bg-white dark:bg-brand-darkCard border-2 border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden shadow-sm">
                        <div className="bg-brand-cream dark:bg-gray-800 p-4 border-b-2 border-gray-200 dark:border-gray-700 flex justify-between items-center">
                            <h3 className="font-bold text-lg text-gray-700 dark:text-brand-gold flex items-center gap-2">
                                <SubjectIcon subject={subject} className="text-brand-blue" />
                                {subject}
                            </h3>
                            <span className="bg-white dark:bg-gray-900 px-2 py-1 rounded-lg text-xs font-bold text-gray-400 border-2 border-gray-100 dark:border-gray-600">
                                {SUBJECT_TOPICS[subject]?.length || 0} Topics
                            </span>
                        </div>
                        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                            {SUBJECT_TOPICS[subject]?.map((topic) => (
                                <button
                                    key={topic}
                                    onClick={() => handleNodeClick(subject, topic, 'Medium', 'PRACTICE')}
                                    className="flex items-center p-3 rounded-xl hover:bg-brand-cream dark:hover:bg-gray-700 border-2 border-transparent hover:border-brand-gold transition-colors text-left group"
                                >
                                    <div className="w-10 h-10 rounded-lg bg-brand-blue/10 text-brand-blue flex items-center justify-center mr-3 group-hover:scale-110 transition-transform">
                                        <Target size={20} />
                                    </div>
                                    <div>
                                        <div className="font-bold text-gray-700 dark:text-gray-200 text-sm">{topic}</div>
                                        <div className="text-xs text-gray-400">Start Practice</div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    // ... renderMock remains mostly the same, just ensure imports
    const renderMock = () => {
        const mockCount = user.mockTestsTaken || 0;
        const mockUnlocked = mockCount > 0;
        const mocksLeftForGoal = Math.max(0, 5 - mockCount);

        return (
            <div className="space-y-6 pb-20 flex flex-col items-center">
                <div className="text-center mb-2">
                    <h2 className="text-2xl font-bold text-gray-700 dark:text-white">Mock Exams</h2>
                    <p className="text-gray-500 dark:text-gray-400">Simulate real {user.exam} conditions</p>
                </div>

                {/* Goal Progress */}
                <div className="w-full max-w-md bg-white dark:bg-brand-darkCard p-4 rounded-2xl border-2 border-gray-200 dark:border-gray-700 shadow-sm">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-bold text-gray-400 uppercase">Mock Mastery Goal</span>
                        <span className="text-brand-goldDark font-bold text-sm">{mockCount} / 5 Completed</span>
                    </div>
                    <div className="w-full h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div className="h-full bg-brand-gold transition-all duration-500" style={{ width: `${Math.min(100, (mockCount / 5) * 100)}%` }}></div>
                    </div>
                    <div className="mt-2 text-xs text-center text-gray-500">
                        {mocksLeftForGoal === 0 ? "Goal Achieved! Keep practicing!" : `${mocksLeftForGoal} more to reach mastery level.`}
                    </div>
                </div>

                <div className="bg-white dark:bg-brand-darkCard w-full max-w-md rounded-2xl border-2 border-brand-gold p-6 shadow-lg relative overflow-hidden group">
                    <div className="absolute top-0 right-0 bg-brand-gold text-xs font-bold px-3 py-1 rounded-bl-xl text-white">RECOMMENDED</div>
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 bg-brand-blue rounded-full flex items-center justify-center text-white">
                            <Timer size={32} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-800 dark:text-white">Full Length Mock</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{user.exam} Pattern</p>
                        </div>
                    </div>
                    <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-2 mb-6">
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>Mixed Topics (Quant, Logic, Verbal)</li>
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>Standard 15m Timer (Customizable)</li>
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>AI-Powered Exam Difficulty</li>
                    </ul>
                    <Button fullWidth onClick={onStartMock}>
                        Setup Mock Test <PlayCircle size={20} />
                    </Button>
                </div>

                <div className={`w-full max-w-md rounded-2xl border-2 border-dashed p-6 flex flex-col items-center text-center transition-colors
                    ${mockUnlocked ? 'bg-white dark:bg-brand-darkCard border-brand-gold' : 'bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-600 opacity-75'}
               `}>
                    {mockUnlocked ? (
                        <>
                            <Unlock size={32} className="text-brand-gold mb-2" />
                            <h3 className="font-bold text-gray-800 dark:text-white">Custom Series Unlocked!</h3>
                            <p className="text-xs text-gray-500 mb-4">Create unlimited mocks to improve your score.</p>
                            <Button variant="secondary" fullWidth onClick={onStartMock}>Create Custom Mock</Button>
                        </>
                    ) : (
                        <>
                            <Lock size={32} className="text-gray-400 mb-2" />
                            <h3 className="font-bold text-gray-600 dark:text-gray-400">Unlock Custom Series</h3>
                            <p className="text-xs text-gray-400">Complete 1 Mock to unlock unlimited creation</p>
                        </>
                    )}
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-white dark:bg-brand-darkBg relative transition-colors duration-300">
            {/* Header - z-50 ensures it's above everything during scroll */}
            <header className="sticky top-0 z-50 bg-white/95 dark:bg-brand-darkBg/95 backdrop-blur-sm border-b-2 border-gray-100 dark:border-gray-700 p-3 flex justify-between items-center max-w-5xl mx-auto w-full shadow-sm">
                <div className="flex items-center gap-2">
                    <Logo className="w-8 h-8" />
                    <div className="font-bold text-2xl tracking-tighter">
                        <span className="text-black dark:text-white">Learn</span>
                        <span className="text-brand-gold">crew</span>
                    </div>
                </div>

                <div className="flex items-center space-x-3 font-bold text-gray-500 dark:text-gray-300">
                    <button
                        onClick={onToggleDarkMode}
                        className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                        {user.isDarkMode ? <Sun size={20} className="text-brand-gold" /> : <Moon size={20} className="text-brand-blue" />}
                    </button>

                    <div className="flex items-center space-x-1 text-brand-red">
                        <Flame size={20} fill="currentColor" />
                        <span className="hidden sm:inline">{user.streak}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-brand-blue">
                        <Gem size={20} />
                        <span className="hidden sm:inline">{user.gems}</span>
                    </div>

                    <button onClick={onViewProfile} className="flex items-center space-x-2 hover:bg-gray-100 dark:hover:bg-gray-800 p-1 pr-2 rounded-xl transition border-2 border-transparent hover:border-gray-200 dark:hover:border-gray-600">
                        <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden flex-shrink-0 border border-gray-300">
                            {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" alt="Avatar" /> :
                                <div className="w-full h-full flex items-center justify-center text-gray-500 text-sm">{user.name.charAt(0)}</div>}
                        </div>
                    </button>

                    <button
                        onClick={onViewKnowledgeBase}
                        className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-brand-blue"
                        title="Knowledge Base"
                    >
                        <BookOpen size={20} />
                    </button>
                </div>
            </header>

            <div className="max-w-2xl mx-auto mt-6 px-4">
                {activeTab === 'path' && renderPath()}
                {activeTab === 'practice' && renderPractice()}
                {activeTab === 'mock' && renderMock()}
            </div>

            {/* Treasure Modal */}
            {treasure && (
                <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white dark:bg-brand-darkCard p-8 rounded-3xl text-center max-w-sm w-full animate-bounce-short border-4 border-brand-gold">
                        <Gift size={64} className="text-brand-gold mx-auto mb-4" />
                        <h2 className="text-2xl font-extrabold text-gray-800 dark:text-white">Treasure Claimed!</h2>
                        <div className="my-6 space-y-2">
                            <div className="text-xl font-bold text-brand-blue">+{treasure.gems} Gems 💎</div>
                            <div className="text-xl font-bold text-brand-green">+{treasure.xp} XP ⚡</div>
                        </div>
                        <Button onClick={() => setTreasure(null)} fullWidth>Awesome!</Button>
                    </div>
                </div>
            )}

            {/* Lesson Preview Modal */}
            {previewLesson && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-end md:items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white dark:bg-brand-darkCard w-full max-w-md rounded-3xl overflow-hidden animate-slide-up p-6 shadow-2xl">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h2 className="text-xl font-bold text-gray-700 dark:text-white">{previewLesson.topic}</h2>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-gray-400 font-bold text-xs uppercase">{previewLesson.subject}</span>
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold text-white 
                                    ${previewLesson.difficulty === 'Easy' ? 'bg-brand-green' : previewLesson.difficulty === 'Medium' ? 'bg-brand-gold' : 'bg-brand-red'}`}>
                                        {previewLesson.difficulty}
                                    </span>
                                </div>
                            </div>
                            <button onClick={() => setPreviewLesson(null)} className="bg-gray-100 dark:bg-gray-700 p-2 rounded-full text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600"><div className="w-4 h-4 flex items-center justify-center">✕</div></button>
                        </div>

                        <div className="flex flex-col gap-4">
                            <div className="bg-brand-gold/10 dark:bg-brand-gold/5 p-4 rounded-xl border-2 border-brand-gold/20 flex gap-4 items-center">
                                <div className="w-12 h-12 bg-brand-gold rounded-full flex items-center justify-center text-white text-xl shadow-sm">💡</div>
                                <div className="flex-1">
                                    <div className="font-bold text-gray-700 dark:text-gray-200">Visual Guide</div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">Learn the basics with picture cards</div>
                                </div>
                                <Button onClick={() => {
                                    setPreviewLesson(null);
                                    onOpenGuidebook(previewLesson.subject, previewLesson.topic);
                                }} variant="secondary">Read</Button>
                            </div>

                            <div className="bg-brand-blue/10 dark:bg-blue-900/20 p-4 rounded-xl border-2 border-brand-blue/20 flex gap-4 items-center">
                                <div className="w-12 h-12 bg-brand-blue rounded-full flex items-center justify-center text-white text-xl shadow-sm">⚡</div>
                                <div className="flex-1">
                                    <div className="font-bold text-gray-700 dark:text-gray-200">Practice Quiz</div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">Test your knowledge with 12 questions</div>
                                </div>
                                <Button onClick={() => {
                                    setPreviewLesson(null);
                                    onStartLesson(previewLesson.subject, previewLesson.topic, previewLesson.difficulty, previewLesson.context);
                                }}>Start</Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
