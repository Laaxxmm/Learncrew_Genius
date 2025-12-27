
import React, { useState } from 'react';
import { ExamType, UserProfile } from '../types';
import { EXAMS } from '../constants';
import { Button } from './Button';
import { generateStudyPlan } from '../services/geminiService';
import { registerUser, loginUser } from '../services/authService'; // Firebase Auth
import { saveUserProfile } from '../services/dbService'; // Firestore
import { submitRegistrationToSheet } from '../services/sheetService';
import { ArrowRight, Calendar, User, Mail } from 'lucide-react';
import { Logo } from './Logo';

interface OnboardingProps {
    onComplete: (profile: UserProfile) => void;
    onSwitchToLogin: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete, onSwitchToLogin }) => {
    const [step, setStep] = useState(1);

    // Simplified form data for Firebase Auth
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        exam: ExamType.MAT,
        examDate: '',
        coachingInterest: false
    });

    const [error, setError] = useState('');
    const [showLoginLink, setShowLoginLink] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        setError('');
        setShowLoginLink(false);
    };

    const calculateDays = (dateString: string): number => {
        const examDate = new Date(dateString);
        const today = new Date();
        const diffTime = Math.abs(examDate.getTime() - today.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays > 0 ? diffDays : 30;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (step < 3) {
            setStep(step + 1);
        } else {
            setLoading(true);
            setError('');
            setShowLoginLink(false);

            try {
                let uid: string;

                // 1. Try to Create User in Supabase Auth
                try {
                    const { user } = await registerUser(formData.email, formData.password);
                    if (!user) throw new Error("Registration failed");
                    uid = user.id;
                } catch (authErr: any) {
                    // SMART RECOVERY: If email exists, try to login with the given password
                    if (authErr.message?.includes('already registered') || authErr.code === 'user_already_exists') {
                        try {
                            console.log("Email exists, attempting auto-login for profile recovery...");
                            const { user } = await loginUser(formData.email, formData.password);
                            if (!user) throw new Error("Login failed");
                            uid = user.id;
                        } catch (loginErr) {
                            // Password didn't match, so it's a true error
                            setShowLoginLink(true);
                            throw new Error("Email already registered. Please login.");
                        }
                    } else {
                        throw authErr;
                    }
                }

                const days = formData.examDate ? calculateDays(formData.examDate) : 30;

                // 2. Construct Profile Object
                const finalProfile: UserProfile = {
                    uid: uid,
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    exam: formData.exam,
                    examDate: formData.examDate,
                    coachingInterest: formData.coachingInterest,
                    totalDays: days,
                    currentDay: 1,
                    xp: 0,
                    streak: 0,
                    gems: 0,
                    completedLessons: [],
                    mockTestsTaken: 0,
                    savedLessonState: null,
                    isDarkMode: false,
                    customKnowledge: ''
                };

                // 3. Save to Firestore (Upsert)
                // If user existed but profile was missing, this fixes it.
                // If user existed and profile existed, this updates it with new onboarding choices.
                await saveUserProfile(finalProfile);

                // 4. Send to Sheets (Legacy)
                submitRegistrationToSheet(finalProfile);

                onComplete(finalProfile);

            } catch (err: any) {
                console.error(err);
                if (err.message.includes('email-already-in-use')) {
                    setError('Email already registered.');
                    setShowLoginLink(true);
                } else {
                    setError(err.message || 'Registration failed.');
                }
            } finally {
                setLoading(false);
            }
        }
    };

    const progressWidth = (step / 3) * 100;

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-brand-cream p-4 md:p-6">
            <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-xl border-2 border-brand-goldDark relative overflow-hidden">

                <div className="absolute top-0 left-0 w-full h-2 bg-gray-100">
                    <div className="h-full bg-brand-gold transition-all duration-500" style={{ width: `${progressWidth}%` }}></div>
                </div>

                <div className="mb-6 text-center pt-4">
                    <div className="flex justify-center mb-2">
                        <Logo className="w-24 h-24" />
                    </div>
                    <h1 className="text-2xl font-extrabold text-gray-800">Create Profile</h1>
                    <p className="text-gray-500 text-sm font-bold">Step {step} of 3</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {step === 1 && (
                        <div className="space-y-4 animate-slide-up">
                            <h2 className="text-lg font-bold text-brand-blueDark flex items-center gap-2">
                                <User size={20} /> Personal Details
                            </h2>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Full Name</label>
                                <input
                                    required
                                    type="text"
                                    className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-brand-gold focus:outline-none bg-gray-50 text-lg font-semibold"
                                    placeholder="e.g. John Doe"
                                    value={formData.name}
                                    onChange={e => handleChange('name', e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Phone Number</label>
                                <input
                                    required
                                    type="tel"
                                    className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-brand-gold focus:outline-none bg-gray-50 text-lg font-semibold"
                                    placeholder="e.g. 9876543210"
                                    value={formData.phone}
                                    onChange={e => handleChange('phone', e.target.value)}
                                />
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-4 animate-slide-up">
                            <h2 className="text-lg font-bold text-brand-blueDark flex items-center gap-2">
                                <Mail size={20} /> Account Login
                            </h2>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Email Address</label>
                                <input
                                    required
                                    type="email"
                                    className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-brand-gold focus:outline-none bg-gray-50 text-lg font-semibold"
                                    placeholder="john@example.com"
                                    value={formData.email}
                                    onChange={e => handleChange('email', e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Create Password</label>
                                <input
                                    required
                                    type="password"
                                    className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-brand-gold focus:outline-none bg-gray-50 text-lg font-semibold"
                                    placeholder="Min 6 characters"
                                    value={formData.password}
                                    onChange={e => handleChange('password', e.target.value)}
                                />
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-4 animate-slide-up">
                            <h2 className="text-lg font-bold text-brand-blueDark flex items-center gap-2">
                                <Calendar size={20} /> Exam Goal
                            </h2>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Target Exam</label>
                                <select
                                    className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-brand-gold focus:outline-none bg-gray-50 text-lg font-semibold"
                                    value={formData.exam}
                                    onChange={e => handleChange('exam', e.target.value as ExamType)}
                                >
                                    {EXAMS.map(exam => (
                                        <option key={exam} value={exam}>{exam}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Exam Date</label>
                                <input
                                    required
                                    type="date"
                                    className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-brand-gold focus:outline-none bg-gray-50 text-lg font-semibold"
                                    value={formData.examDate}
                                    onChange={e => handleChange('examDate', e.target.value)}
                                />
                            </div>
                            <div className="p-3 border-2 border-gray-200 rounded-xl bg-gray-50 hover:bg-brand-cream transition-colors">
                                <label className="flex items-center space-x-3 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="w-5 h-5 text-brand-gold rounded focus:ring-brand-gold border-gray-300"
                                        checked={formData.coachingInterest}
                                        onChange={e => handleChange('coachingInterest', e.target.checked)}
                                    />
                                    <span className="text-gray-700 font-bold text-sm">I'm interested in coaching.</span>
                                </label>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="bg-red-50 border-2 border-red-100 rounded-xl p-4 text-center">
                            <p className="text-brand-red font-bold text-sm mb-2">{error}</p>
                            {showLoginLink && (
                                <Button
                                    variant="outline"
                                    onClick={onSwitchToLogin}
                                    fullWidth
                                    className="!py-2 !text-sm"
                                >
                                    Go to Login
                                </Button>
                            )}
                        </div>
                    )}

                    <Button type="submit" fullWidth disabled={loading}>
                        {loading ? 'Setting up Account...' : step === 3 ? 'Start Journey' : 'Continue'}
                        {!loading && step < 3 && <ArrowRight size={18} />}
                    </Button>
                </form>

                <div className="mt-6 text-center border-t border-gray-100 pt-4">
                    <p className="text-gray-400 text-sm mb-2">Already have an account?</p>
                    <button onClick={onSwitchToLogin} className="text-brand-blue font-extrabold uppercase tracking-wider text-sm hover:underline">
                        Login Here
                    </button>
                </div>
            </div>
        </div>
    );
};
