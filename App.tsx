
import React, { useState, useEffect } from 'react';
import { ViewState, UserProfile, Subject } from './types';
import { Onboarding } from './components/Onboarding';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { Lesson } from './components/Lesson';
import { MockTest } from './components/MockTest';
import { Leaderboard } from './components/Leaderboard';
import { Guidebook } from './components/Guidebook';
import { Profile } from './components/Profile';
import { BottomNav } from './components/BottomNav';
import { Logo } from './components/Logo';
import { AdminPanel } from './components/AdminPanel';
import { KnowledgeBase } from './components/KnowledgeBase';

// Services
import { updateUserProgressDB, getUserProfile } from './services/dbService';
import { subscribeToAuthChanges, logoutUser } from './services/authService';
import { requestNotificationPermission, sendNotification } from './services/notificationService';
import { getSyllabusForExam, SUBJECT_TOPICS } from './constants';

interface LessonConfig {
    subject: Subject;
    topic: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    context: 'DAILY' | 'PRACTICE';
}

const SplashScreen = ({ onFinish }: { onFinish: () => void }) => {
    useEffect(() => {
        const timer = setTimeout(onFinish, 2000);
        return () => clearTimeout(timer);
    }, [onFinish]);

    return (
        <div className="fixed inset-0 z-[100] bg-white dark:bg-brand-darkBg flex flex-col items-center justify-center transition-colors duration-500">
            <div className="animate-pop-in flex flex-col items-center">
                <Logo className="w-40 h-40 mb-6" />
                <div className="font-extrabold text-4xl tracking-tighter">
                    <span className="text-black dark:text-white">Learn</span>
                    <span className="text-brand-gold">crew</span>
                </div>
                <div className="text-xl font-bold text-gray-500 dark:text-gray-400 tracking-widest uppercase mt-2">
                    Genius
                </div>
            </div>
        </div>
    );
};

const App: React.FC = () => {
    const [showSplash, setShowSplash] = useState(true);
    const [view, setView] = useState<ViewState>(ViewState.ONBOARDING);
    const [dashboardTab, setDashboardTab] = useState<'path' | 'practice' | 'mock'>('path');
    const [user, setUser] = useState<UserProfile | null>(null);
    const [lessonConfig, setLessonConfig] = useState<LessonConfig | null>(null);
    const [showBreakModal, setShowBreakModal] = useState(false);
    const [authLoading, setAuthLoading] = useState(true);

    // Auth State Listener
    useEffect(() => {
        const unsubscribe = subscribeToAuthChanges(async (user) => {
            if (user) {
                // User is signed in, fetch profile from DB
                const profile = await getUserProfile(user.id);
                if (profile) {
                    setUser(profile);
                    if (!showSplash) setView(ViewState.DASHBOARD);
                }
            } else {
                setUser(null);
                if (!showSplash && view !== ViewState.ADMIN) setView(ViewState.LOGIN);
            }
            setAuthLoading(false);
        });
        return () => unsubscribe();
    }, [showSplash]);

    // Dark Mode Effect
    useEffect(() => {
        if (user?.isDarkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [user?.isDarkMode]);

    const handleSplashFinish = () => {
        setShowSplash(false);
        if (user) {
            setView(ViewState.DASHBOARD);
            requestNotificationPermission();
        } else if (!authLoading) {
            setView(ViewState.LOGIN);
        }
    };

    const handleLoginOrRegister = (profile: UserProfile) => {
        setUser(profile);
        setView(ViewState.DASHBOARD);
        requestNotificationPermission();
    };

    const handleStartLesson = (subject: Subject, topic: string, difficulty: 'Easy' | 'Medium' | 'Hard', context: 'DAILY' | 'PRACTICE') => {
        setLessonConfig({ subject, topic, difficulty, context });
        setView(ViewState.LESSON);
    };

    const handleOpenGuidebook = (subject: Subject, topic: string) => {
        setLessonConfig({ subject, topic, difficulty: 'Easy', context: 'PRACTICE' });
        setView(ViewState.GUIDEBOOK);
    }

    const toggleDarkMode = () => {
        if (!user || !user.uid) return;
        const newMode = !user.isDarkMode;
        updateUserProgressDB(user.uid, { isDarkMode: newMode });
        setUser({ ...user, isDarkMode: newMode });
    }

    const handleJumpLevel = (day: number) => {
        if (user && user.uid) {
            updateUserProgressDB(user.uid, { currentDay: day });
            setUser({ ...user, currentDay: day });
        }
    }

    const handleLessonComplete = (earnedXp: number, autoStartNext: boolean = false) => {
        if (user && user.uid) {
            const today = new Date().toISOString().split('T')[0];
            const newXp = user.xp + earnedXp;
            const newGems = user.gems + Math.floor(earnedXp / 10);
            const newStreak = user.streak + (user.lastPracticeDate !== today ? 1 : 0);

            let newDay = user.currentDay;

            if (lessonConfig?.context === 'DAILY') {
                if (user.currentDay < user.totalDays) {
                    newDay = user.currentDay + 1;
                    sendNotification("Daily Goal Met! 🎉", `You've unlocked Day ${newDay}. Keep the streak alive!`);
                    if ((newDay - 1) % 5 === 0) {
                        setShowBreakModal(true);
                    }
                }
            }

            // Update Local State
            const updatedUser = {
                ...user,
                xp: newXp,
                gems: newGems,
                streak: newStreak,
                currentDay: newDay,
                lastPracticeDate: today,
                savedLessonState: null
            };
            setUser(updatedUser);

            // Sync DB
            updateUserProgressDB(user.uid, {
                xp: newXp,
                gems: newGems,
                streak: newStreak,
                currentDay: newDay,
                lastPracticeDate: today,
                savedLessonState: null
            });

            // Navigation
            if (autoStartNext && lessonConfig?.context === 'DAILY') {
                // ... same calculation logic as before ...
                const syllabus = getSyllabusForExam(updatedUser.exam);
                const subjectIndex = (newDay - 1) % syllabus.length;
                const dailySubject = syllabus[subjectIndex];
                const topics = SUBJECT_TOPICS[dailySubject] || ['General'];
                const topicIndex = Math.floor((newDay - 1) / syllabus.length) % topics.length;
                const dailyTopic = topics[topicIndex];

                const progress = newDay / updatedUser.totalDays;
                let difficulty: 'Easy' | 'Medium' | 'Hard' = 'Easy';
                if (progress > 0.33) difficulty = 'Medium';
                if (progress > 0.66) difficulty = 'Hard';

                handleStartLesson(dailySubject, dailyTopic, difficulty, 'DAILY');
            } else {
                setView(ViewState.DASHBOARD);
            }
        }
    };

    const handleMockComplete = (earnedXp: number) => {
        if (user && user.uid) {
            const today = new Date().toISOString().split('T')[0];
            const newXp = user.xp + earnedXp;
            const currentMocks = user.mockTestsTaken || 0;

            const updatedUser = { ...user, xp: newXp, lastPracticeDate: today, mockTestsTaken: currentMocks + 1 };
            setUser(updatedUser);
            updateUserProgressDB(user.uid, { xp: newXp, lastPracticeDate: today, mockTestsTaken: currentMocks + 1 });
            setView(ViewState.DASHBOARD);
        }
    }

    const handleLogout = async () => {
        await logoutUser();
        setUser(null);
        setView(ViewState.LOGIN);
    }

    const handleTreasureClaim = (gems: number, xp: number) => {
        if (user && user.uid) {
            const updatedUser = { ...user, gems: user.gems + gems, xp: user.xp + xp };
            setUser(updatedUser);
            updateUserProgressDB(user.uid, { gems: updatedUser.gems, xp: updatedUser.xp });
        }
    }

    const handleNav = (targetView: ViewState, tab?: 'path' | 'practice' | 'mock') => {
        setView(targetView);
        if (targetView === ViewState.DASHBOARD && tab) {
            setDashboardTab(tab);
        }
    };

    return (
        <div className="text-brand-text font-sans">
            {showSplash && <SplashScreen onFinish={handleSplashFinish} />}

            {!showSplash && view === ViewState.ONBOARDING && (
                <Onboarding
                    onComplete={handleLoginOrRegister}
                    onSwitchToLogin={() => setView(ViewState.LOGIN)}
                />
            )}

            {!showSplash && view === ViewState.LOGIN && (
                <Login
                    onLogin={handleLoginOrRegister}
                    onSwitchToRegister={() => setView(ViewState.ONBOARDING)}
                    onViewAdmin={() => setView(ViewState.ADMIN)}
                />
            )}

            {!showSplash && view === ViewState.ADMIN && (
                <AdminPanel onBack={() => setView(ViewState.LOGIN)} />
            )}

            {!showSplash && view === ViewState.KNOWLEDGE_BASE && (
                <KnowledgeBase onBack={() => setView(ViewState.DASHBOARD)} />
            )}

            {!showSplash && view === ViewState.DASHBOARD && user && (
                <Dashboard
                    user={user}
                    activeTab={dashboardTab}
                    onStartLesson={handleStartLesson}
                    onStartMock={() => { setView(ViewState.DASHBOARD); setDashboardTab('mock'); }}
                    onOpenGuidebook={handleOpenGuidebook}
                    onViewLeaderboard={() => setView(ViewState.LEADERBOARD)}
                    onViewProfile={() => setView(ViewState.PROFILE)}
                    onViewKnowledgeBase={() => setView(ViewState.KNOWLEDGE_BASE)}
                    onToggleDarkMode={toggleDarkMode}
                    onClaimTreasure={handleTreasureClaim}
                    onJumpLevel={handleJumpLevel}
                />
            )}

            {!showSplash && view === ViewState.PROFILE && user && (
                <Profile
                    user={user}
                    onBack={() => setView(ViewState.DASHBOARD)}
                    onLogout={handleLogout}
                    onUpdateUser={setUser}
                />
            )}

            {!showSplash && view === ViewState.LESSON && user && lessonConfig && (
                <Lesson
                    subject={lessonConfig.subject}
                    topic={lessonConfig.topic}
                    difficulty={lessonConfig.difficulty}
                    exam={user.exam}
                    context={lessonConfig.context}
                    onComplete={handleLessonComplete}
                    onExit={() => setView(ViewState.DASHBOARD)}
                />
            )}

            {!showSplash && view === ViewState.MOCK_TEST && user && (
                <MockTest
                    exam={user.exam}
                    onComplete={handleMockComplete}
                    onExit={() => setView(ViewState.DASHBOARD)}
                />
            )}

            {!showSplash && view === ViewState.GUIDEBOOK && lessonConfig && (
                <Guidebook
                    subject={lessonConfig.subject}
                    topic={lessonConfig.topic}
                    onClose={() => setView(ViewState.DASHBOARD)}
                    onStartPractice={() => setView(ViewState.LESSON)}
                />
            )}

            {!showSplash && view === ViewState.LEADERBOARD && user && (
                <Leaderboard
                    currentXp={user.xp}
                    onBack={() => setView(ViewState.DASHBOARD)}
                />
            )}

            {!showSplash && user && (view === ViewState.DASHBOARD || view === ViewState.LEADERBOARD) && (
                <BottomNav
                    currentView={view}
                    currentTab={dashboardTab}
                    onNav={handleNav}
                />
            )}

            {showBreakModal && (
                <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6">
                    <div className="bg-white dark:bg-brand-darkCard p-8 rounded-3xl max-w-sm w-full text-center animate-bounce-short">
                        <div className="text-6xl mb-4">☕</div>
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Great Progress!</h2>
                        <p className="text-gray-600 dark:text-gray-300 mb-6">You've completed 5 days in a row. Research shows taking a short break improves memory retention.</p>
                        <button
                            onClick={() => setShowBreakModal(false)}
                            className="bg-brand-gold text-brand-text font-bold py-3 px-6 rounded-xl w-full"
                        >
                            I'm rested, let's go!
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default App;
