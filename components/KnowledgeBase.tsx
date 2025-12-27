
import React, { useState, useRef } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
// @ts-ignore
import pdfWorker from 'pdfjs-dist/build/pdf.worker?url';
import { generateEmbedding, extractQuestionsFromText } from '../services/geminiService';
import { storeEmbedding, saveQuestions } from '../services/dbService';
// ...

import { Button } from './Button';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

// Initialize PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export const KnowledgeBase: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const [uploading, setUploading] = useState(false);
    const [status, setStatus] = useState<string>('');
    const [error, setError] = useState<string>('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (file.type !== 'application/pdf') {
            setError('Please upload a valid PDF file.');
            return;
        }

        setUploading(true);
        setStatus('Reading PDF...');
        setError('');

        try {
            // 1. Read PDF Text
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            let fullText = '';

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                const pageText = textContent.items.map((item: any) => item.str).join(' ');
                fullText += ` ${pageText}`;
                setStatus(`Reading page ${i} of ${pdf.numPages}...`);
            }

            // 2. Chunk Text
            setStatus('Processing content...');
            const chunks = chunkText(fullText, 1000); // ~1000 chars per chunk

            // 3. Generate Embeddings & Store
            let processed = 0;
            for (const chunk of chunks) {
                setStatus(`Learning chunk ${processed + 1} of ${chunks.length}...`);

                // 1. Generate Embedding
                const embedding = await generateEmbedding(chunk);

                // 2. Store in Supabase
                await storeEmbedding(chunk, embedding, {
                    filename: file.name,
                    uploadedAt: new Date().toISOString()
                });

                // 3. Generate Question Bank (Learn Once)
                setStatus(`Generating questions for chunk ${processed + 1}...`);
                const questions = await extractQuestionsFromText(chunk, 'General' as any, file.name.replace('.pdf', ''));

                if (questions.length > 0) {
                    await saveQuestions(questions);
                }

                processed++;
            }

            setStatus('Success! Knowledge base updated.');
            setTimeout(() => setStatus(''), 3000);

        } catch (err: any) {
            console.error(err);
            setError('Failed to process PDF. ' + (err.message || ''));
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const chunkText = (text: string, chunkSize: number): string[] => {
        const chunks = [];
        for (let i = 0; i < text.length; i += chunkSize) {
            chunks.push(text.slice(i, i + chunkSize));
        }
        return chunks;
    };

    return (
        <div className="min-h-screen bg-brand-cream dark:bg-brand-darkBg p-6">
            <div className="max-w-2xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-3xl font-extrabold text-gray-800 dark:text-white">Knowledge Base</h1>
                    <Button variant="outline" onClick={onBack}>Back to Dashboard</Button>
                </div>

                <div className="bg-white dark:bg-brand-darkCard rounded-3xl p-8 shadow-xl border-2 border-brand-gold">
                    <div className="text-center mb-8">
                        <div className="bg-brand-blue/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Upload className="text-brand-blue w-10 h-10" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Upload Study Material</h2>
                        <p className="text-gray-500 dark:text-gray-400">
                            Upload PDF textbooks or notes. The AI will learn from them to generate better questions.
                        </p>
                    </div>

                    <div className="flex justify-center mb-6">
                        <input
                            type="file"
                            ref={fileInputRef}
                            accept=".pdf"
                            onChange={handleFileUpload}
                            className="hidden"
                            id="pdf-upload"
                        />
                        <label
                            htmlFor="pdf-upload"
                            className={`
                                cursor-pointer flex items-center gap-3 px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105
                                ${uploading
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    : 'bg-brand-gold text-brand-text hover:shadow-lg shadow-brand-gold/30'
                                }
                            `}
                        >
                            {uploading ? <Loader2 className="animate-spin" /> : <FileText />}
                            {uploading ? 'Processing...' : 'Select PDF File'}
                        </label>
                    </div>

                    {status && (
                        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3 text-green-700 font-medium animate-fade-in">
                            <CheckCircle size={20} />
                            {status}
                        </div>
                    )}

                    {error && (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3 text-red-700 font-medium animate-fade-in">
                            <AlertCircle size={20} />
                            {error}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
