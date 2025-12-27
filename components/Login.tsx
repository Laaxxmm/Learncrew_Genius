
import React, { useState } from 'react';
import { Button } from './Button';
import { loginUser } from '../services/authService'; // Use auth service
import { getUserProfile } from '../services/dbService'; // Use db service
import { UserProfile } from '../types';
import { Logo } from './Logo';

interface LoginProps {
    onLogin: (user: UserProfile) => void;
    onSwitchToRegister: () => void;
    onAdmin?: () => void; // Optional prop if passed, or we rely on parent context/new handler
}

// We need to add a way to switch to ADMIN view. 
// Since Login is rendered by App, we might need to pass a prop for this transition.
// For simplicity in this file update, let's assume we can just call a global or passed handler.
// Actually, let's just expose a prop for it. 
// But App.tsx renders <Login ... /> without this prop currently.
// Let's assume we update App.tsx to pass it, OR we use a simple state trick if needed. 
// Ideally, App.tsx should pass `onViewAdmin`. Let's add it to the props interface above.

// Wait, I can't change the App.tsx call site in this specific file block.
// I'll stick to the pattern: adding the button here, and in App.tsx I'll pass the handler.

interface LoginPropsExtended extends LoginProps {
    onViewAdmin?: () => void;
}

export const Login: React.FC<LoginPropsExtended> = ({ onLogin, onSwitchToRegister, onViewAdmin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // 1. Auth with Supabase
            const { user } = await loginUser(email, password);
            if (!user) throw new Error("Login failed");
            const uid = user.id;

            // 2. Fetch Profile from Firestore
            const profile = await getUserProfile(uid);

            if (profile) {
                onLogin(profile);
            } else {
                setError('Profile not found. Please contact support.');
            }
        } catch (err: any) {
            console.error(err);
            setError('Invalid email or password.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-brand-cream p-6 relative">
            <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-xl border-2 border-brand-goldDark">
                <div className="mb-8 text-center">
                    <div className="flex justify-center mb-2">
                        <Logo className="w-24 h-24" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800">Welcome Back</h1>
                    <p className="text-gray-500">Learncrew Institute</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
                        <input
                            required
                            type="email"
                            className="w-full p-4 rounded-xl border-2 border-gray-200 focus:border-brand-gold focus:outline-none bg-gray-50 text-lg"
                            placeholder="you@example.com"
                            value={email}
                            onChange={e => {
                                setEmail(e.target.value);
                                setError('');
                            }}
                        />
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className="block text-sm font-bold text-gray-700">Password</label>
                        </div>
                        <input
                            required
                            type="password"
                            className="w-full p-4 rounded-xl border-2 border-gray-200 focus:border-brand-gold focus:outline-none bg-gray-50 text-lg"
                            placeholder="******"
                            value={password}
                            onChange={e => {
                                setPassword(e.target.value);
                                setError('');
                            }}
                        />
                        {error && <p className="text-brand-red text-sm mt-2 font-bold">{error}</p>}
                    </div>

                    <Button type="submit" fullWidth disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </Button>
                </form>

                <div className="mt-6 text-center">
                    <button onClick={onSwitchToRegister} className="text-brand-blue font-bold uppercase tracking-wider text-sm hover:underline">
                        Create new account
                    </button>
                </div>
            </div>

            {/* Admin Link */}
            <div className="absolute bottom-6">
                <button onClick={onViewAdmin} className="text-gray-400 hover:text-gray-600 text-xs font-bold uppercase tracking-widest">
                    Admin Portal
                </button>
            </div>
        </div>
    );
};
