import { supabase } from "./supabaseConfig";
import { UserProfile, KnowledgeDocument, ExamType, Subject, Question } from "../types";

// Helper to remove undefined fields which Supabase might reject if not nullable
const cleanData = (data: any) => {
    return JSON.parse(JSON.stringify(data));
};

// ==========================
// USER DATA
// ==========================

export const saveUserProfile = async (user: UserProfile) => {
    if (!user.uid) return;
    try {
        const userData = cleanData(user);
        // Assuming 'users' table exists with 'uid' as primary key
        const { error } = await supabase
            .from('users')
            .upsert(userData, { onConflict: 'uid' });

        if (error) throw error;
    } catch (e) {
        console.error('Error in saveUserProfile:', e);
        throw e;
    }
};

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
    try {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('uid', uid)
            .single();

        if (error) {
            if (error.code === 'PGRST116') return null; // Not found
            throw error;
        }
        return data as UserProfile;
    } catch (e) {
        console.error('Error in getUserProfile:', e);
    }
    return null;
};

export const updateUserProgressDB = async (uid: string, updates: Partial<UserProfile>) => {
    try {
        const cleanUpdates = cleanData(updates);
        const { error } = await supabase
            .from('users')
            .update(cleanUpdates)
            .eq('uid', uid);

        if (error) throw error;
    } catch (e) {
        console.error('Error in updateUserProgressDB:', e);
    }
};

// ==========================
// SERVER-SIDE KNOWLEDGE BASE
// ==========================

export const addServerKnowledge = async (knowledge: KnowledgeDocument) => {
    const CHUNK_SIZE = 200000;
    const content = knowledge.content || "";

    try {
        if (content.length <= CHUNK_SIZE) {
            const cleanKnowledge = cleanData(knowledge);
            const { error } = await supabase
                .from('knowledge')
                .insert(cleanKnowledge);

            if (error) throw error;
            console.log("Knowledge added to server (Single Doc)");
        } else {
            const totalChunks = Math.ceil(content.length / CHUNK_SIZE);
            console.log(`Content too large (${content.length} chars). Splitting into ${totalChunks} chunks...`);

            const uploadPromises = [];

            for (let i = 0; i < totalChunks; i++) {
                const start = i * CHUNK_SIZE;
                const end = start + CHUNK_SIZE;
                const chunkContent = content.substring(start, end);

                const chunkData = {
                    ...knowledge,
                    content: chunkContent,
                    chunkIndex: i + 1,
                    totalChunks: totalChunks,
                    isChunked: true,
                    originalLength: content.length
                };

                uploadPromises.push(
                    supabase.from('knowledge').insert(cleanData(chunkData))
                );
            }

            await Promise.all(uploadPromises);
            console.log(`Successfully uploaded ${totalChunks} chunks.`);
        }
    } catch (e) {
        console.error('Error in addServerKnowledge:', e);
        alert("Failed to save knowledge. Check console for details.");
        throw e;
    }
};

// ==========================
// VECTOR KNOWLEDGE BASE (RAG)
// ==========================

export const storeEmbedding = async (content: string, embedding: number[], metadata: any) => {
    try {
        const { error } = await supabase
            .from('embeddings')
            .insert({
                content,
                embedding,
                metadata
            });
        if (error) throw error;
    } catch (e) {
        console.error('Error storing embedding:', e);
        throw e;
    }
};

export const searchSimilarDocuments = async (queryEmbedding: number[], matchThreshold: number = 0.5, matchCount: number = 5) => {
    try {
        const { data, error } = await supabase.rpc('match_documents', {
            query_embedding: queryEmbedding,
            match_threshold: matchThreshold,
            match_count: matchCount
        });

        if (error) throw error;
        return data;
    } catch (e) {
        console.error('Error searching documents:', e);
        return [];
    }
};

// ==========================
// QUESTION BANK
// ==========================

export const saveQuestions = async (questions: Question[]) => {
    try {
        const { error } = await supabase
            .from('questions')
            .insert(questions.map(q => ({
                text: q.text,
                options: q.options,
                "correctAnswerIndex": q.correctAnswerIndex,
                explanation: q.explanation,
                difficulty: q.difficulty,
                subject: q.subject,
                topic: q.topic,
                "sourceId": null // Could link to embedding ID if available
            })));

        if (error) throw error;
    } catch (e) {
        console.error('Error saving questions:', e);
        throw e;
    }
};

export const fetchQuestionsFromBank = async (subject: Subject, topic: string, difficulty: string, count: number): Promise<Question[]> => {
    try {
        // 1. Try to get questions for specific topic
        let { data, error } = await supabase
            .from('questions')
            .select('*')
            .eq('subject', subject)
            .eq('topic', topic)
            .eq('difficulty', difficulty)
            .limit(count * 2); // Fetch more to randomize

        if (error) throw error;

        // 2. Fallback: If not enough, get questions for the subject (broader)
        if (!data || data.length < count) {
            const { data: fallbackData } = await supabase
                .from('questions')
                .select('*')
                .eq('subject', subject)
                .eq('difficulty', difficulty)
                .limit(count * 2);

            if (fallbackData) {
                data = [...(data || []), ...fallbackData];
            }
        }

        if (!data || data.length === 0) return [];

        // 3. Shuffle and return requested count
        const shuffled = data.sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count).map((q: any) => ({
            id: q.id,
            text: q.text,
            options: q.options,
            correctAnswerIndex: q.correctAnswerIndex,
            explanation: q.explanation,
            subject: q.subject,
            topic: q.topic,
            difficulty: q.difficulty
        }));

    } catch (e) {
        console.error('Error fetching questions from bank:', e);
        return [];
    }
};

export const getServerKnowledge = async (exam: ExamType, subject: Subject): Promise<string> => {
    // Legacy function kept for compatibility, but we should prefer vector search
    // For now, let's return empty or basic info if used, or deprecate it.
    // Actually, let's keep it working as a fallback or "General Info" fetcher if needed.
    return "";
};
