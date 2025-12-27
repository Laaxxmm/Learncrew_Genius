
import React, { useState, useRef } from 'react';
import { ExamType, Subject } from '../types';
import { EXAMS } from '../constants';
import { Button } from './Button';
import { addServerKnowledge } from '../services/dbService';
import { ArrowLeft, CloudUpload, Lock, Database, FileText, Upload } from 'lucide-react';

interface AdminPanelProps {
    onBack: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onBack }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [pin, setPin] = useState('');
    
    const [exam, setExam] = useState<ExamType | 'ALL'>('ALL');
    const [subject, setSubject] = useState<Subject | 'ALL'>('ALL');
    const [content, setContent] = useState('');
    const [uploading, setUploading] = useState(false);
    
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (pin === 'admin123') { // Simple PIN for demo purposes
            setIsAuthenticated(true);
        } else {
            alert("Invalid PIN");
        }
    }

    const handleFileRead = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // PDF Handling Check
        if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
            alert("⚠️ PDF Parsing requires external processing.\n\nPlease copy the text from the PDF and paste it here, or convert the PDF to a .txt file first.");
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const text = event.target?.result as string;
            if (text) {
                setContent(prev => prev + (prev ? "\n\n" : "") + `--- IMPORTED FILE: ${file.name} ---\n` + text);
            }
        };
        reader.onerror = () => {
            alert("Failed to read file.");
        }
        reader.readAsText(file);
    };

    const handleUpload = async () => {
        if (content.length < 20) return alert("Content too short. Please paste full syllabus or notes.");
        
        setUploading(true);
        await addServerKnowledge({
            exam: exam,
            subject: subject,
            content: content,
            addedBy: 'ADMIN',
            createdAt: Date.now()
        });
        setUploading(false);
        setContent('');
        alert("Success! Knowledge added to the database.");
    }

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-brand-darkBg p-6">
                <div className="bg-brand-darkCard p-8 rounded-2xl border-2 border-brand-gold w-full max-w-sm text-center">
                    <Lock size={48} className="text-brand-gold mx-auto mb-4" />
                    <h1 className="text-xl font-bold text-white mb-6">Admin Portal</h1>
                    <form onSubmit={handleLogin} className="space-y-4">
                        <input 
                            type="password" 
                            className="w-full p-3 rounded-xl bg-gray-800 border border-gray-700 text-white text-center font-mono tracking-widest text-xl focus:border-brand-gold outline-none"
                            placeholder="ENTER PIN"
                            value={pin}
                            onChange={e => setPin(e.target.value)}
                        />
                        <Button fullWidth>Access</Button>
                    </form>
                    <button onClick={onBack} className="mt-6 text-gray-500 text-sm hover:text-white">Back to App</button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-brand-darkBg p-6 transition-colors">
            <div className="max-w-3xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <button onClick={onBack} className="p-2 bg-white dark:bg-brand-darkCard rounded-xl shadow-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50">
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                        <Database className="text-brand-blue" /> Knowledge Base Manager
                    </h1>
                    <div className="w-10"></div>
                </div>

                <div className="bg-white dark:bg-brand-darkCard rounded-3xl p-6 shadow-lg border-2 border-brand-blue/20">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Target Exam</label>
                            <select 
                                className="w-full p-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white font-bold"
                                value={exam}
                                onChange={e => setExam(e.target.value as any)}
                            >
                                <option value="ALL">ALL EXAMS</option>
                                {EXAMS.map(e => <option key={e} value={e}>{e}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Subject</label>
                            <select 
                                className="w-full p-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white font-bold"
                                value={subject}
                                onChange={e => setSubject(e.target.value as any)}
                            >
                                <option value="ALL">ALL SUBJECTS</option>
                                {Object.values(Subject).map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="mb-2 flex justify-between items-end">
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Study Content (Text)</label>
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="text-brand-blue text-xs font-bold flex items-center gap-1 hover:underline bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-lg"
                        >
                            <Upload size={14} /> Import File
                        </button>
                        <input 
                            type="file" 
                            ref={fileInputRef}
                            className="hidden"
                            accept=".txt,.md,.json,.csv,.js"
                            onChange={handleFileRead}
                        />
                    </div>
                    
                    <textarea 
                        className="w-full h-64 p-4 rounded-xl border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 focus:border-brand-blue focus:outline-none resize-none font-mono text-sm"
                        placeholder="Paste chapter text, formulas, definitions, or rules here. Or click 'Import File' to upload .txt/.md files."
                        value={content}
                        onChange={e => setContent(e.target.value)}
                    ></textarea>
                    <p className="text-[10px] text-gray-400 mt-1 mb-4 text-right">
                        Supported: .txt, .md, .json, .csv | For PDFs, please convert to text first.
                    </p>

                    <Button onClick={handleUpload} fullWidth disabled={uploading}>
                        {uploading ? 'Uploading...' : 'Upload to Database'} <CloudUpload size={20} />
                    </Button>
                </div>
                
                <div className="mt-8 text-center text-gray-400 text-sm">
                    <p>Content uploaded here is stored in the <b>knowledge</b> collection in Firestore.</p>
                    <p>The AI uses RAG (Retrieval Augmented Generation) to read this during question creation.</p>
                </div>
            </div>
        </div>
    );
};
