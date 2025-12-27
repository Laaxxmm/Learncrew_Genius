import React, { useEffect, useState } from 'react';
import { Subject } from '../types';
import { Button } from './Button';
import { generateConceptGuide, GuideData } from '../services/geminiService';
import { ArrowRight, ArrowLeft, X, BookOpen } from 'lucide-react';

interface GuidebookProps {
    subject: Subject;
    topic: string;
    onClose: () => void;
    onStartPractice: () => void;
}

export const Guidebook: React.FC<GuidebookProps> = ({ subject, topic, onClose, onStartPractice }) => {
    const [guide, setGuide] = useState<GuideData | null>(null);
    const [currentCard, setCurrentCard] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadGuide = async () => {
            const data = await generateConceptGuide(subject, topic);
            setGuide(data);
            setLoading(false);
        };
        loadGuide();
    }, [subject, topic]);

    if (loading) {
        return (
            <div className="fixed inset-0 z-50 bg-white dark:bg-brand-darkBg flex flex-col items-center justify-center">
                <div className="text-6xl animate-bounce mb-4">📖</div>
                <h2 className="text-xl font-bold text-gray-700 dark:text-white">Preparing your Guide...</h2>
                <p className="text-gray-500 dark:text-gray-400">Gathering tips for {topic}</p>
            </div>
        );
    }

    if (!guide) return null;

    const isLast = currentCard === guide.cards.length - 1;

    return (
        <div className="fixed inset-0 z-50 bg-gray-900/90 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-brand-darkCard w-full max-w-md rounded-3xl overflow-hidden shadow-2xl relative flex flex-col h-[80vh] md:h-auto md:min-h-[600px]">
                {/* Header */}
                <div className="p-4 bg-brand-gold text-brand-text flex justify-between items-center border-b-4 border-brand-goldDark">
                    <button onClick={onClose} className="hover:bg-white/20 p-2 rounded-full"><X size={20} /></button>
                    <h2 className="font-bold text-lg tracking-wide">Guidebook</h2>
                    <div className="w-8"></div> 
                </div>

                {/* Content */}
                <div className="flex-1 p-8 flex flex-col items-center text-center overflow-y-auto bg-brand-cream dark:bg-brand-darkBg">
                    <h1 className="text-2xl font-extrabold text-gray-800 dark:text-white mb-2">{guide.title}</h1>
                    <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full mb-8">
                        <div className="h-full bg-brand-gold rounded-full transition-all duration-300 shadow-sm" style={{width: `${((currentCard + 1) / guide.cards.length) * 100}%`}}></div>
                    </div>
                    
                    <div className="animate-fade-in w-full flex-1 flex flex-col justify-center">
                         <h3 className="text-xl font-bold text-brand-blueDark mb-4">{guide.cards[currentCard].heading}</h3>
                         <div className="text-lg text-gray-600 dark:text-gray-300 mb-8 leading-relaxed whitespace-pre-wrap font-medium">
                            {guide.cards[currentCard].content}
                         </div>
                         
                         <div className="bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 w-full shadow-sm">
                            <div className="text-xs uppercase tracking-widest font-bold text-gray-400 mb-2">Example</div>
                            <div className="font-mono text-brand-goldDark font-bold text-lg whitespace-pre-wrap">
                                {guide.cards[currentCard].example}
                            </div>
                         </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t-2 border-gray-100 dark:border-gray-700 flex justify-between gap-4 bg-white dark:bg-brand-darkCard">
                    <Button 
                        variant="secondary" 
                        onClick={() => setCurrentCard(Math.max(0, currentCard - 1))}
                        disabled={currentCard === 0}
                        className={currentCard === 0 ? 'invisible' : ''}
                    >
                        <ArrowLeft size={24} />
                    </Button>
                    
                    {isLast ? (
                        <Button variant="primary" onClick={onStartPractice} className="flex-1">
                            Start Practice
                        </Button>
                    ) : (
                        <Button variant="primary" onClick={() => setCurrentCard(currentCard + 1)} className="flex-1">
                            Next <ArrowRight size={20} />
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
};