
import React, { useState, useRef } from 'react';
import { UserProfile, Subject } from '../types';
import { Button } from './Button';
import { ArrowLeft, Camera, LogOut, Settings, Moon, Sun, Phone, FileText, Save, CloudUpload } from 'lucide-react';
import { updateUserProgressDB, addServerKnowledge } from '../services/dbService';

interface ProfileProps {
    user: UserProfile;
    onBack: () => void;
    onLogout: () => void;
    onUpdateUser: (user: UserProfile) => void;
}

export const Profile: React.FC<ProfileProps> = ({ user, onBack, onLogout, onUpdateUser }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [editMode, setEditMode] = useState(false);
    const [formData, setFormData] = useState({
        name: user.name,
        exam: user.exam,
    });
    
    const [customKnowledge, setCustomKnowledge] = useState(user.customKnowledge || '');
    const [isKnowledgeSaved, setIsKnowledgeSaved] = useState(false);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && user.uid) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                updateUserProgressDB(user.uid!, { avatar: base64String });
                onUpdateUser({ ...user, avatar: base64String });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = () => {
        if(user.uid) {
            updateUserProgressDB(user.uid, { name: formData.name, exam: formData.exam });
            onUpdateUser({ ...user, name: formData.name, exam: formData.exam });
            setEditMode(false);
        }
    };

    const handleSaveKnowledge = () => {
        if(user.uid) {
            updateUserProgressDB(user.uid, { customKnowledge });
            onUpdateUser({ ...user, customKnowledge });
            setIsKnowledgeSaved(true);
            setTimeout(() => setIsKnowledgeSaved(false), 2000);
        }
    };

    const toggleDarkMode = () => {
        if(!user.uid) return;
        const newMode = !user.isDarkMode;
        updateUserProgressDB(user.uid, { isDarkMode: newMode });
        onUpdateUser({ ...user, isDarkMode: newMode });
    }

    return (
        <div className="min-h-screen bg-brand-cream dark:bg-brand-darkBg max-w-3xl mx-auto transition-colors duration-300">
             <div className="p-4 flex items-center justify-between sticky top-0 bg-brand-cream dark:bg-brand-darkBg z-10">
                <button onClick={onBack} className="text-gray-500 hover:bg-black/5 dark:hover:bg-white/10 p-2 rounded-xl"><ArrowLeft /></button>
                <h1 className="font-bold text-xl text-gray-700 dark:text-white">Profile</h1>
                <button onClick={() => setEditMode(!editMode)} className="text-brand-blue hover:bg-blue-50 dark:hover:bg-blue-900/20 p-2 rounded-xl">
                    <Settings size={24} />
                </button>
            </div>

            <div className="p-6 flex flex-col items-center pb-24">
                <div className="relative mb-6 group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    <div className="w-32 h-32 rounded-full border-4 border-brand-gold bg-white flex items-center justify-center overflow-hidden shadow-lg">
                        {user.avatar ? (
                            <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <div className="text-4xl font-bold text-gray-300">{user.name.charAt(0)}</div>
                        )}
                    </div>
                    <div className="absolute bottom-0 right-0 bg-brand-blue p-2 rounded-full text-white border-2 border-white shadow-sm">
                        <Camera size={18} />
                    </div>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        accept="image/*" 
                        className="hidden" 
                    />
                </div>

                {editMode ? (
                    <div className="w-full space-y-4 mb-6">
                        <input 
                            className="w-full p-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-brand-darkCard dark:text-white text-center font-bold text-xl"
                            value={formData.name}
                            onChange={e => setFormData({...formData, name: e.target.value})}
                        />
                        <Button onClick={handleSave} fullWidth>Save Changes</Button>
                    </div>
                ) : (
                    <>
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-1">{user.name}</h2>
                        <p className="text-gray-500 dark:text-gray-400 font-bold mb-6">{user.email || user.phone}</p>
                    </>
                )}

                <div className="grid grid-cols-2 gap-4 w-full mb-8">
                    <div className="bg-white dark:bg-brand-darkCard p-4 rounded-2xl border-2 border-gray-200 dark:border-gray-700 shadow-sm">
                        <div className="text-gray-400 font-bold text-xs uppercase mb-1">Target Exam</div>
                        <div className="text-brand-blue font-bold text-lg">{user.exam}</div>
                    </div>
                    <div className="bg-white dark:bg-brand-darkCard p-4 rounded-2xl border-2 border-gray-200 dark:border-gray-700 shadow-sm">
                        <div className="text-gray-400 font-bold text-xs uppercase mb-1">Total XP</div>
                        <div className="text-brand-gold font-bold text-lg">{user.xp} XP</div>
                    </div>
                </div>

                {/* Local Knowledge (Private) */}
                <div className="w-full bg-white dark:bg-brand-darkCard p-5 rounded-2xl border-2 border-brand-gold/20 shadow-sm mb-8">
                    <div className="flex items-center gap-2 mb-3">
                        <div className="bg-brand-gold/10 p-2 rounded-lg text-brand-goldDark">
                            <FileText size={24} />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg text-gray-800 dark:text-white">Private Notes</h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Paste notes here. Only for YOU.</p>
                        </div>
                    </div>
                    <textarea 
                        className="w-full h-24 p-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 focus:border-brand-gold focus:outline-none text-sm mb-3 resize-none"
                        placeholder="My personal formulas..."
                        value={customKnowledge}
                        onChange={(e) => setCustomKnowledge(e.target.value)}
                    ></textarea>
                    <Button 
                        onClick={handleSaveKnowledge} 
                        variant="secondary" 
                        fullWidth 
                        className={isKnowledgeSaved ? "!bg-brand-green !border-brand-greenDark !text-white" : ""}
                    >
                        {isKnowledgeSaved ? <><Save size={18} /> Saved!</> : "Save Private Notes"}
                    </Button>
                </div>

                {/* Contact Support Section */}
                <div className="w-full bg-gradient-to-r from-brand-blue to-blue-400 p-4 rounded-2xl border-none shadow-md flex items-center justify-between mb-8 text-white">
                    <div>
                        <div className="font-bold text-lg mb-1">Need Coaching?</div>
                        <div className="text-xs opacity-90 mb-2">Contact us for expert classes</div>
                        <div className="font-mono font-bold bg-white/20 px-3 py-1 rounded-lg inline-flex items-center gap-2">
                            <Phone size={14} /> +91 97382 55304
                        </div>
                    </div>
                    <div className="text-4xl">👨‍🏫</div>
                </div>

                <div className="w-full bg-white dark:bg-brand-darkCard p-4 rounded-2xl border-2 border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        {user.isDarkMode ? <Moon className="text-brand-blue" /> : <Sun className="text-brand-gold" />}
                        <span className="font-bold text-gray-700 dark:text-white">Appearance</span>
                    </div>
                    <button 
                        onClick={toggleDarkMode}
                        className={`w-14 h-8 rounded-full p-1 transition-colors ${user.isDarkMode ? 'bg-brand-blue' : 'bg-gray-300'}`}
                    >
                        <div className={`w-6 h-6 bg-white rounded-full shadow-sm transition-transform ${user.isDarkMode ? 'translate-x-6' : ''}`}></div>
                    </button>
                </div>

                <Button variant="danger" onClick={onLogout} fullWidth className="mt-auto">
                    <LogOut size={20} /> Logout
                </Button>
            </div>
        </div>
    );
};
