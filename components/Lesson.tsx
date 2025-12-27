
import React, { useState, useEffect } from 'react';
import { Question, Subject, ExamType } from '../types';
import { generateQuestions, getAIExplanation } from '../services/geminiService';
import { getUser, updateUserProgress } from '../services/storageService'; // Import storage functions
import { Button } from './Button';
import { X, Heart, CheckCircle, AlertCircle, MessageSquare, ArrowRight, Play } from 'lucide-react';
import confetti from 'canvas-confetti';

interface LessonProps {
  subject: Subject;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  exam: ExamType;
  context: 'DAILY' | 'PRACTICE';
  onComplete: (xp: number, autoStartNext?: boolean) => void;
  onExit: () => void;
}

export const Lesson: React.FC<LessonProps> = ({ subject, topic, difficulty, exam, context, onComplete, onExit }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [status, setStatus] = useState<'loading' | 'active' | 'checked' | 'finished'>('loading');
  const [isCorrect, setIsCorrect] = useState(false);
  const [hearts, setHearts] = useState(5);
  const [xp, setXp] = useState(0);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [showQuitModal, setShowQuitModal] = useState(false);
  const [showResumeModal, setShowResumeModal] = useState(false);

  // Load content or check for saved state
  useEffect(() => {
    // Check local storage for saved state and user preferences
    const keys = Object.keys(localStorage).filter(k => k.startsWith('aptigenius_user_'));
    if (keys.length > 0) {
        const userData = JSON.parse(localStorage.getItem(keys[0]) || '{}');
        if (userData.savedLessonState && userData.savedLessonState.topic === topic) {
            setShowResumeModal(true);
            return; // Wait for user decision
        }
    }

    startNewLesson();
  }, [subject, topic, exam, difficulty]);

  const startNewLesson = async () => {
    setQuestions([]);
    setCurrentQIndex(0);
    setSelectedOption(null);
    setStatus('loading');
    setHearts(5);
    setXp(0);
    setAiExplanation(null);

    // Fetch custom context from user profile if available
    let customContext = "";
    const keys = Object.keys(localStorage).filter(k => k.startsWith('aptigenius_user_'));
    if (keys.length > 0) {
        const userData = JSON.parse(localStorage.getItem(keys[0]) || '{}');
        if (userData.customKnowledge) {
            customContext = userData.customKnowledge;
        }
    }

    const qs = await generateQuestions(subject, topic, exam, difficulty, 12, customContext);
    setQuestions(qs);
    setStatus('active');
  }

  const resumeLesson = () => {
      const keys = Object.keys(localStorage).filter(k => k.startsWith('aptigenius_user_'));
      if (keys.length > 0) {
          const userData = JSON.parse(localStorage.getItem(keys[0]) || '{}');
          const saved = userData.savedLessonState;
          if (saved) {
              setQuestions(saved.questions);
              setCurrentQIndex(saved.currentQIndex);
              setXp(saved.xp);
              setHearts(saved.hearts);
              setStatus('active');
              setShowResumeModal(false);
          }
      }
  }

  const saveProgress = () => {
      const keys = Object.keys(localStorage).filter(k => k.startsWith('aptigenius_user_'));
      if (keys.length > 0) {
          const phone = keys[0].replace('aptigenius_user_', '');
          updateUserProgress(phone, {
              savedLessonState: {
                  questions,
                  currentQIndex,
                  xp,
                  hearts,
                  subject,
                  topic
              }
          });
      }
  }

  const clearSavedProgress = () => {
      const keys = Object.keys(localStorage).filter(k => k.startsWith('aptigenius_user_'));
      if (keys.length > 0) {
          const phone = keys[0].replace('aptigenius_user_', '');
          updateUserProgress(phone, { savedLessonState: null });
      }
  }

  // Trigger confetti when finishing
  useEffect(() => {
      if (status === 'finished') {
          const duration = 3000;
          const end = Date.now() + duration;

          const frame = () => {
            confetti({
              particleCount: 2,
              angle: 60,
              spread: 55,
              origin: { x: 0 },
              colors: ['#FFD700', '#FFC107', '#F44336', '#2196F3']
            });
            confetti({
              particleCount: 2,
              angle: 120,
              spread: 55,
              origin: { x: 1 },
              colors: ['#FFD700', '#FFC107', '#F44336', '#2196F3']
            });

            if (Date.now() < end) {
              requestAnimationFrame(frame);
            }
          };
          frame();
      }
  }, [status]);

  const handleCheck = () => {
    if (selectedOption === null) return;

    const correct = selectedOption === questions[currentQIndex].correctAnswerIndex;
    setIsCorrect(correct);
    setStatus('checked');

    if (correct) {
      setXp(prev => prev + 10);
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3');
      audio.volume = 0.2;
      audio.play().catch(() => {});

      // Mini Confetti for correct answer
      confetti({
          particleCount: 40,
          spread: 70,
          origin: { y: 0.7 },
          colors: ['#4ade80', '#22c55e'] // Green shades
      });

    } else {
      setHearts(prev => Math.max(0, prev - 1));
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2003/2003-preview.mp3');
      audio.volume = 0.2;
      audio.play().catch(() => {});
    }
  };

  const handleNext = () => {
    setAiExplanation(null);
    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex(prev => prev + 1);
      setSelectedOption(null);
      setStatus('active');
    } else {
      setStatus('finished');
    }
  };

  const handleExplainAI = async () => {
    setLoadingAI(true);
    const explanation = await getAIExplanation(questions[currentQIndex], selectedOption!);
    setAiExplanation(explanation);
    setLoadingAI(false);
  };

  const handleExitRequest = () => {
      if (status === 'finished' || hearts === 0) {
          clearSavedProgress(); // Clear if finished naturally
          onExit();
      } else {
          setShowQuitModal(true);
      }
  }

  const handleConfirmQuit = () => {
      saveProgress(); // Save state before quitting
      onExit();
  }

  if (showResumeModal) {
      return (
          <div className="min-h-screen flex flex-col items-center justify-center bg-brand-cream p-6 text-center">
              <div className="bg-white p-8 rounded-3xl shadow-xl max-w-sm w-full border-2 border-brand-gold">
                  <h2 className="text-2xl font-bold text-brand-goldDark mb-4">Resume Lesson?</h2>
                  <p className="text-gray-600 mb-6">You have an unfinished lesson on <b>{topic}</b>.</p>
                  <div className="space-y-3">
                      <Button onClick={resumeLesson} fullWidth>
                          <Play size={20} /> Resume
                      </Button>
                      <Button onClick={() => { setShowResumeModal(false); startNewLesson(); }} variant="ghost" fullWidth>
                          Start Over
                      </Button>
                  </div>
              </div>
          </div>
      )
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-brand-gold animate-pulse p-4 text-center bg-white dark:bg-brand-darkBg">
        <div className="text-6xl mb-4">🦉</div>
        <div className="font-bold text-xl mb-2 dark:text-white">Designing Lesson...</div>
        <p className="text-gray-500 dark:text-gray-400">{subject} • {topic}</p>
        <p className="text-xs text-gray-400 mt-2">Adapting difficulty: {difficulty}</p>
      </div>
    );
  }

  if (status === 'finished') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-brand-cream dark:bg-brand-darkBg p-6 text-center">
         <div className="text-6xl mb-6 animate-bounce-short">🏆</div>
         <h2 className="text-3xl font-extrabold text-brand-goldDark mb-2">Lesson Complete!</h2>
         <p className="text-gray-500 dark:text-gray-400 mb-6 text-lg">You've practiced {topic} with {questions.length} questions.</p>
         <div className="flex flex-col items-center gap-2 mb-8 bg-white dark:bg-brand-darkCard p-6 rounded-2xl border-2 border-brand-gold/30 shadow-md w-full max-w-xs">
            <div className="text-brand-blue font-bold text-xl">Total Score</div>
            <div className="text-4xl font-extrabold text-brand-gold">+{xp} XP</div>
         </div>
         <div className="w-full max-w-xs space-y-3">
             {context === 'DAILY' ? (
                 <>
                    <Button onClick={() => onComplete(xp, true)} variant="primary" fullWidth className="py-4 text-lg shadow-lg border-b-8">
                        Start Next Level <ArrowRight size={24} />
                    </Button>
                    <Button onClick={() => onComplete(xp, false)} variant="ghost" fullWidth>Return to Path</Button>
                 </>
             ) : (
                 <Button onClick={() => onComplete(xp, false)} fullWidth>Complete Practice</Button>
             )}
         </div>
      </div>
    );
  }

  if (hearts === 0) {
     return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-brand-darkBg p-6 text-center">
         <div className="text-6xl mb-6">💔</div>
         <h2 className="text-2xl font-bold text-gray-700 dark:text-white mb-2">Out of Hearts!</h2>
         <p className="text-gray-500 dark:text-gray-400 mb-8">Take a break and review your mistakes.</p>
         <Button onClick={() => { clearSavedProgress(); onExit(); }} variant="outline" fullWidth>Quit Lesson</Button>
      </div>
    );
  }

  const currentQuestion = questions[currentQIndex];
  const progress = ((currentQIndex) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-white dark:bg-brand-darkBg flex flex-col max-w-2xl mx-auto relative">
      {/* Header */}
      <div className="p-4 flex items-center gap-4">
        <button onClick={handleExitRequest} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"><X /></button>
        <div className="flex-1 bg-gray-200 dark:bg-gray-700 h-4 rounded-full overflow-hidden">
          <div className="bg-brand-gold h-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
        </div>
        <div className="text-brand-red font-bold flex items-center gap-1">
            <Heart fill="currentColor" size={20} /> {hearts}
        </div>
      </div>

      {/* Question Area */}
      <div className="flex-1 p-6 overflow-y-auto pb-40">
        <h2 className="text-xl font-bold text-gray-700 dark:text-gray-100 mb-8 leading-relaxed">{currentQuestion.text}</h2>

        <div className="space-y-3">
          {currentQuestion.options.map((opt, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrectAnswer = idx === currentQuestion.correctAnswerIndex;
            
            let optionStyle = "border-gray-200 bg-white dark:bg-brand-darkCard dark:border-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800";
            
            // Pre-check style (selection)
            if (isSelected && status !== 'checked') {
                optionStyle = "border-brand-blue bg-blue-50 dark:bg-blue-900/30 text-brand-blue";
            }
            
            // Post-check styles (Green/Red)
            if (status === 'checked') {
               if (isSelected && isCorrect) {
                   // Correct Selection (GREEN)
                   optionStyle = "border-brand-green bg-green-50 dark:bg-green-900/30 text-brand-greenDark"; 
               } else if (isSelected && !isCorrect) {
                   // Wrong Selection (RED)
                   optionStyle = "border-brand-red bg-red-100 dark:bg-red-900/30 text-brand-redDark";
               } else if (isCorrectAnswer && !isCorrect) {
                   // Show correct answer if wrong was selected (GREEN)
                   optionStyle = "border-brand-green bg-green-50 dark:bg-green-900/30 text-brand-greenDark"; 
               }
            }

            return (
              <button
                key={idx}
                disabled={status === 'checked'}
                onClick={() => setSelectedOption(idx)}
                className={`w-full p-4 rounded-2xl border-2 border-b-4 text-left font-medium text-base transition-all ${optionStyle}`}
              >
                <div className="flex items-start">
                    <div className={`w-6 h-6 rounded flex-shrink-0 border-2 mr-3 flex items-center justify-center text-xs font-bold mt-0.5
                        ${status === 'checked' && (isSelected || isCorrectAnswer) ? 'border-current' : 'border-gray-200 dark:border-gray-600 text-gray-400'}
                    `}>
                        {String.fromCharCode(65 + idx)}
                    </div>
                    {opt}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Sheet */}
      <div className={`fixed bottom-0 left-0 right-0 border-t-2 p-4 md:p-8 transition-all duration-300 z-20
         ${status === 'checked' 
            ? (isCorrect ? 'bg-green-50 border-brand-green dark:bg-green-900/20 dark:border-brand-green' : 'bg-brand-red/10 border-brand-red dark:bg-red-900/20 dark:border-brand-red') 
            : 'bg-white border-gray-200 dark:bg-brand-darkCard dark:border-gray-800'
         } max-w-2xl mx-auto
      `}>
          {status === 'checked' ? (
             <div className="flex flex-col gap-4 animate-slide-up">
                <div className="flex items-start gap-3 mb-2">
                    {isCorrect ? (
                        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-brand-green flex-shrink-0 border border-brand-green">
                            <CheckCircle fill="currentColor" size={32} className="bg-white rounded-full"/>
                        </div>
                    ) : (
                        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-brand-red flex-shrink-0 border border-brand-red">
                            <AlertCircle fill="currentColor" size={32} className="bg-white rounded-full"/>
                        </div>
                    )}
                    <div>
                        <h3 className={`font-extrabold text-xl ${isCorrect ? 'text-brand-greenDark' : 'text-brand-redDark'}`}>
                            {isCorrect ? 'Excellent!' : 'Incorrect'}
                        </h3>
                        {!isCorrect && <p className="text-brand-redDark font-medium text-sm">Correct answer: {currentQuestion.options[currentQuestion.correctAnswerIndex]}</p>}
                    </div>
                </div>
                
                {/* AI Explanation Area */}
                {!isCorrect && (
                    <div className="w-full">
                        {!aiExplanation ? (
                            <Button 
                                variant="ghost" 
                                className="w-full text-sm border-2 border-brand-blue/20 bg-brand-blue/5 hover:bg-brand-blue/10 text-brand-blueDark mb-2" 
                                onClick={handleExplainAI}
                                disabled={loadingAI}
                            >
                                <MessageSquare size={18} className="mr-2" />
                                {loadingAI ? "Consulting AI Tutor..." : "Why is this wrong? (Ask AI)"}
                            </Button>
                        ) : (
                            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border-2 border-brand-blue/20 text-gray-700 dark:text-gray-300 text-sm animate-fade-in shadow-sm mb-2">
                                <div className="flex items-center gap-2 mb-2 text-brand-blueDark font-bold">
                                    <div className="w-6 h-6 bg-brand-blue rounded-full flex items-center justify-center text-white text-xs">AI</div>
                                    Explanation
                                </div>
                                {aiExplanation}
                            </div>
                        )}
                    </div>
                )}

                <Button 
                    variant={isCorrect ? 'primary' : 'danger'} 
                    className={isCorrect ? '!bg-brand-green !border-brand-greenDark hover:!bg-green-400 text-white' : ''}
                    fullWidth 
                    onClick={handleNext}
                >
                    Continue
                </Button>
             </div>
          ) : (
            <Button 
                variant={selectedOption !== null ? 'primary' : 'secondary'}
                fullWidth 
                disabled={selectedOption === null}
                onClick={handleCheck}
                className={selectedOption === null ? '!bg-gray-200 dark:!bg-gray-700 !border-gray-300 dark:!border-gray-600 !text-gray-400' : ''}
            >
                Check
            </Button>
          )}
      </div>

      {/* Quit Confirmation Modal */}
      {showQuitModal && (
          <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm">
              <div className="bg-white dark:bg-brand-darkCard p-6 rounded-3xl max-w-sm w-full border-2 border-brand-gold/50 animate-bounce-short text-center">
                  <div className="text-5xl mb-4">🥺</div>
                  <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Wait, don't go!</h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">
                      Your progress will be saved, but you'll break your flow!
                  </p>
                  <div className="space-y-3">
                      <Button onClick={() => setShowQuitModal(false)} fullWidth>
                          Keep Learning
                      </Button>
                      <Button onClick={handleConfirmQuit} variant="ghost" className="text-red-400 hover:text-red-500" fullWidth>
                          Save & Quit
                      </Button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
