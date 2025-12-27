import React, { useState, useEffect } from 'react';
import { Question, ExamType, Subject } from '../types';
import { generateMockExam } from '../services/geminiService';
import { Button } from './Button';
import { X, Clock, CheckCircle, AlertCircle, List, Settings, Sliders } from 'lucide-react';

interface MockTestProps {
  exam: ExamType;
  onComplete: (xp: number) => void;
  onExit: () => void;
}

export const MockTest: React.FC<MockTestProps> = ({ exam, onComplete, onExit }) => {
  const [status, setStatus] = useState<'setup' | 'intro' | 'loading' | 'active' | 'review'>('setup');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({}); // index -> selectedOption
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  
  // Setup State - Default 15 mins
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [questionCount, setQuestionCount] = useState(15);
  const [timeLeft, setTimeLeft] = useState(15 * 60); 

  useEffect(() => {
    let timer: any;
    if (status === 'active' && timeLeft > 0) {
        timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    setStatus('review');
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    }
    return () => clearInterval(timer);
  }, [status, timeLeft]);

  const formatTime = (seconds: number) => {
      const h = Math.floor(seconds / 3600);
      const m = Math.floor((seconds % 3600) / 60);
      const s = seconds % 60;
      return `${h > 0 ? h + ':' : ''}${m < 10 && h > 0 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleSetupComplete = () => {
      setTimeLeft(durationMinutes * 60);
      setStatus('intro');
  }

  const startExam = async () => {
      setStatus('loading');
      const qs = await generateMockExam(exam, questionCount);
      setQuestions(qs);
      setStatus('active');
  };

  const handleSelectOption = (optionIndex: number) => {
      setUserAnswers(prev => ({ ...prev, [currentQIndex]: optionIndex }));
  };

  const calculateScore = () => {
      let correct = 0;
      questions.forEach((q, i) => {
          if (userAnswers[i] === q.correctAnswerIndex) correct++;
      });
      return correct;
  };

  const handleSubmitClick = () => {
      setShowSubmitModal(true);
  };

  const confirmSubmit = () => {
      setShowSubmitModal(false);
      setStatus('review');
  };

  if (status === 'setup') {
      return (
          <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-brand-darkBg p-6 text-center">
              <div className="w-full max-w-md bg-white dark:bg-brand-darkCard rounded-3xl p-8 shadow-xl border-2 border-brand-gold/50">
                  <div className="w-16 h-16 bg-brand-gold/10 text-brand-gold rounded-full flex items-center justify-center mb-6 mx-auto">
                      <Settings size={32} />
                  </div>
                  <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Configure Mock Test</h1>
                  
                  <div className="space-y-6 mb-8 text-left">
                      <div>
                          <label className="flex justify-between text-sm font-bold text-gray-600 dark:text-gray-300 mb-2">
                              <span>Duration</span>
                              <span className="text-brand-blue">{durationMinutes} Mins</span>
                          </label>
                          <input 
                            type="range" 
                            min="5" 
                            max="180" 
                            step="5"
                            value={durationMinutes}
                            onChange={(e) => setDurationMinutes(parseInt(e.target.value))}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-blue"
                          />
                          <div className="flex justify-between text-xs text-gray-400 mt-1">
                              <span>5m</span>
                              <span>15m (Default)</span>
                              <span>3h</span>
                          </div>
                      </div>

                      <div>
                          <label className="flex justify-between text-sm font-bold text-gray-600 dark:text-gray-300 mb-2">
                              <span>Questions</span>
                              <span className="text-brand-blue">{questionCount} Qs</span>
                          </label>
                          <input 
                            type="range" 
                            min="5" 
                            max="50" 
                            step="5"
                            value={questionCount}
                            onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-blue"
                          />
                          <div className="flex justify-between text-xs text-gray-400 mt-1">
                              <span>5</span>
                              <span>50</span>
                          </div>
                      </div>
                  </div>

                  <div className="space-y-3">
                      <Button onClick={handleSetupComplete} fullWidth>Next</Button>
                      <Button onClick={onExit} variant="ghost" fullWidth>Cancel</Button>
                  </div>
              </div>
          </div>
      )
  }

  if (status === 'intro') {
      return (
          <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-brand-darkBg p-6 text-center">
              <div className="w-24 h-24 bg-brand-blue/10 text-brand-blue rounded-full flex items-center justify-center mb-6">
                  <List size={48} />
              </div>
              <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">{exam} Mock</h1>
              <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md">
                  You are about to start a simulated exam.
                  <br/><br/>
                  • {questionCount} Questions (Mixed Topics)<br/>
                  • {durationMinutes} Minutes Limit<br/>
                  • No immediate feedback<br/>
                  • Review answers at the end
              </p>
              <div className="space-y-3 w-full max-w-xs">
                  <Button onClick={startExam} fullWidth>Start Exam</Button>
                  <Button onClick={() => setStatus('setup')} variant="outline" fullWidth>Configure</Button>
                  <Button onClick={onExit} variant="ghost" fullWidth>Cancel</Button>
              </div>
          </div>
      );
  }

  if (status === 'loading') {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center text-brand-blue animate-pulse p-4 text-center bg-white dark:bg-brand-darkBg">
            <div className="text-6xl mb-4">🤖</div>
            <div className="font-bold text-xl mb-2 dark:text-white">Generating Exam Paper...</div>
            <p className="text-gray-500 dark:text-gray-400">Curating {questionCount} questions based on {exam} pattern.</p>
        </div>
      );
  }

  if (status === 'review') {
      const score = calculateScore();
      const percentage = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
      const xpEarned = score * 15; // Higher XP for mock exams

      return (
          <div className="min-h-screen bg-brand-cream dark:bg-brand-darkBg flex flex-col">
              <div className="p-6 bg-white dark:bg-brand-darkCard shadow-sm border-b-2 border-gray-200 dark:border-gray-700 sticky top-0 z-10">
                  <h2 className="text-2xl font-bold text-center text-gray-800 dark:text-white">Exam Results</h2>
                  <div className="flex justify-center mt-4">
                      <div className="text-center px-6 border-r border-gray-200 dark:border-gray-700">
                          <div className="text-xs font-bold text-gray-400 uppercase">Score</div>
                          <div className="text-3xl font-extrabold text-brand-blue">{score}/{questions.length}</div>
                      </div>
                      <div className="text-center px-6">
                          <div className="text-xs font-bold text-gray-400 uppercase">Accuracy</div>
                          <div className={`text-3xl font-extrabold ${percentage > 70 ? 'text-brand-green' : percentage > 40 ? 'text-brand-gold' : 'text-brand-red'}`}>
                              {percentage}%
                          </div>
                      </div>
                  </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4 max-w-2xl mx-auto w-full">
                  {questions.map((q, i) => {
                      const userAnswer = userAnswers[i];
                      const isCorrect = userAnswer === q.correctAnswerIndex;
                      
                      return (
                          <div key={i} className={`bg-white dark:bg-brand-darkCard p-4 rounded-xl border-2 ${isCorrect ? 'border-green-200 dark:border-green-900' : 'border-red-200 dark:border-red-900'}`}>
                                <div className="flex items-start gap-3 mb-2">
                                    <div className={`mt-1 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0
                                        ${isCorrect ? 'bg-brand-green' : 'bg-brand-red'}`}>
                                        {i + 1}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-bold text-gray-700 dark:text-gray-200 text-sm mb-2">{q.text}</p>
                                        <div className="text-xs font-bold uppercase text-gray-400 mb-1">{q.subject}</div>
                                        
                                        <div className="space-y-1">
                                            {q.options.map((opt, optIdx) => {
                                                const isSelected = userAnswer === optIdx;
                                                const isAnswer = q.correctAnswerIndex === optIdx;
                                                let style = "text-gray-500 dark:text-gray-400";
                                                if (isAnswer) style = "text-brand-green font-bold";
                                                if (isSelected && !isAnswer) style = "text-brand-red font-bold line-through";
                                                
                                                return (
                                                    <div key={optIdx} className={`text-sm flex items-center gap-2 ${style}`}>
                                                        {isAnswer && <CheckCircle size={14} />}
                                                        {isSelected && !isAnswer && <AlertCircle size={14} />}
                                                        {opt}
                                                    </div>
                                                )
                                            })}
                                        </div>
                                        {!isCorrect && (
                                            <div className="mt-3 bg-gray-50 dark:bg-gray-800 p-2 rounded text-xs text-gray-600 dark:text-gray-300">
                                                <span className="font-bold">Explanation: </span>{q.explanation}
                                            </div>
                                        )}
                                    </div>
                                </div>
                          </div>
                      );
                  })}
              </div>

              <div className="p-4 bg-white dark:bg-brand-darkCard border-t-2 border-gray-200 dark:border-gray-700">
                   <Button fullWidth onClick={() => onComplete(xpEarned)}>Finish Review (+{xpEarned} XP)</Button>
              </div>
          </div>
      );
  }

  return (
      <div className="min-h-screen bg-white dark:bg-brand-darkBg flex flex-col max-w-2xl mx-auto relative">
          {/* Exam Header */}
          <div className="p-4 border-b-2 border-gray-100 dark:border-gray-700 flex justify-between items-center bg-white dark:bg-brand-darkCard sticky top-0 z-10">
              <div className="font-bold text-gray-500 dark:text-gray-400">Q {currentQIndex + 1} / {questions.length}</div>
              <div className={`font-mono font-bold text-xl flex items-center gap-2 ${timeLeft < 60 ? 'text-brand-red animate-pulse' : 'text-brand-blue'}`}>
                  <Clock size={20} />
                  {formatTime(timeLeft)}
              </div>
              <button onClick={handleSubmitClick} className="text-xs font-bold bg-brand-gold/20 text-brand-goldDark px-3 py-1 rounded-lg hover:bg-brand-gold/30">
                  Submit
              </button>
          </div>

          {/* Question Content */}
          <div className="flex-1 p-6 overflow-y-auto">
               {questions[currentQIndex] && (
                   <>
                        <span className="inline-block px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300 text-[10px] font-bold uppercase rounded mb-2">
                            {questions[currentQIndex].subject}
                        </span>
                        <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-6">{questions[currentQIndex].text}</h2>
                        
                        <div className="space-y-3">
                            {questions[currentQIndex].options.map((opt, idx) => (
                                <button
                                        key={idx}
                                        onClick={() => handleSelectOption(idx)}
                                        className={`w-full p-4 rounded-xl border-2 text-left font-medium transition-all
                                            ${userAnswers[currentQIndex] === idx 
                                                ? 'border-brand-blue bg-blue-50 dark:bg-blue-900/20 text-brand-blue' 
                                                : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 dark:text-gray-300'}
                                        `}
                                >
                                    <span className="mr-3 font-bold opacity-50">{String.fromCharCode(65 + idx)}</span>
                                    {opt}
                                </button>
                            ))}
                        </div>
                   </>
               )}
          </div>

          {/* Navigation */}
          <div className="p-4 border-t-2 border-gray-100 dark:border-gray-700 flex justify-between bg-white dark:bg-brand-darkCard">
               <Button 
                    variant="secondary" 
                    disabled={currentQIndex === 0}
                    onClick={() => setCurrentQIndex(prev => prev - 1)}
                    className={currentQIndex === 0 ? 'opacity-0' : ''}
               >
                   Prev
               </Button>

               {currentQIndex < questions.length - 1 ? (
                   <Button onClick={() => setCurrentQIndex(prev => prev + 1)}>
                       Next
                   </Button>
               ) : (
                   <Button variant="danger" onClick={handleSubmitClick}>
                       Finish
                   </Button>
               )}
          </div>

          {/* Submit Confirmation Modal */}
          {showSubmitModal && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm">
                <div className="bg-white dark:bg-brand-darkCard p-6 rounded-2xl shadow-xl max-w-sm w-full border-2 border-gray-200 dark:border-gray-600 animate-bounce-short">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Submit Exam?</h3>
                    <p className="text-gray-600 dark:text-gray-300 mb-6 text-sm">
                        You have {questions.length - Object.keys(userAnswers).length} unanswered questions. 
                        Time remaining: {formatTime(timeLeft)}.
                    </p>
                    <div className="flex gap-3">
                        <Button variant="ghost" fullWidth onClick={() => setShowSubmitModal(false)}>Cancel</Button>
                        <Button fullWidth onClick={confirmSubmit}>Yes, Submit</Button>
                    </div>
                </div>
            </div>
          )}
      </div>
  );
};