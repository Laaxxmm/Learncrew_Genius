import { GoogleGenAI, Type } from "@google/genai";
import { Question, Subject, ExamType } from "../types";
import { getServerKnowledge, searchSimilarDocuments, fetchQuestionsFromBank } from "./dbService";

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || "YOUR_API_KEY" });

export const generateEmbedding = async (text: string): Promise<number[]> => {
  try {
    const result = await ai.models.embedContent({
      model: "text-embedding-004",
      contents: [
        {
          parts: [{ text }]
        }
      ]
    });
    return result.embeddings?.[0]?.values || [];
  } catch (error) {
    console.error("Error generating embedding:", error);
    throw error;
  }
};

const questionSchema = {
  type: Type.OBJECT,
  properties: {
    text: { type: Type.STRING, description: "Question text (max 20 words)." },
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "4 options (max 5 words each).",
    },
    correctAnswerIndex: { type: Type.INTEGER, description: "0-3" },
    explanation: { type: Type.STRING, description: "1 sentence explanation." },
    difficulty: { type: Type.STRING, description: "Easy/Medium/Hard" },
    topic: { type: Type.STRING },
    subject: { type: Type.STRING }
  },
  required: ["text", "options", "correctAnswerIndex", "explanation", "difficulty", "topic", "subject"],
};

const guideSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    cards: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          heading: { type: Type.STRING },
          content: { type: Type.STRING },
          example: { type: Type.STRING }
        },
        required: ["heading", "content", "example"]
      }
    }
  },
  required: ["title", "cards"]
};

export interface GuideData {
  title: string;
  cards: Array<{ heading: string; content: string; example: string }>;
}

// Detailed Exam Patterns & Difficulty Adjustment
const getExamInstruction = (exam: ExamType) => {
  switch (exam) {
    case ExamType.CAT:
      return "Style: CAT (IIM). High Difficulty. Conceptual, tricky, reading-intensive. Quant: Geometry/Algebra focus. Verbal: RC/Para-jumbles. Logic: Complex arrangements.";
    case ExamType.XAT:
      return "Style: XAT. Very Hard. Decision making focus. Abstract verbal topics.";
    case ExamType.MAT:
    case ExamType.ATMA:
      return "Style: MAT/ATMA. Easy-Medium. Speed is key. Direct calculation, basic grammar, standard series logic. Short questions.";
    case ExamType.SNAP:
      return "Style: SNAP. Speed-based. No GK usually. Logic is analytical. Quant is direct. Medium Difficulty.";
    case ExamType.NMAT:
      return "Style: NMAT. Adaptive style. Medium-Hard. Focus on language skills and logical data sufficiency.";
    case ExamType.PGCET_MBA:
      return "Style: Karnataka PGCET MBA. Medium. Mix of GK, Direct Reasoning, and Formula-based Quant.";
    case ExamType.PGCET_MCA:
      return "Style: PGCET MCA. Focus: Mathematics (Matrices/Algebra), Computer Awareness (Binary/OS), Logical puzzles. Medium.";
    case ExamType.TSICET:
    case ExamType.APICET:
    case ExamType.KMAT:
      return "Style: ICET/KMAT. Easy-Medium. Standard state-level entrance pattern. Direct questions.";
    default:
      return "Style: Standard Aptitude. Balance of conceptual and calculation.";
  }
};


// ... (imports)

export const extractQuestionsFromText = async (text: string, subject: Subject, topic: string): Promise<Question[]> => {
  const modelId = "gemini-2.5-flash";
  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: `Analyze the following text and generate 9 multiple-choice questions:
            - 3 Easy
            - 3 Medium
            - 3 Hard
            
            Subject: ${subject}
            Topic: ${topic}
            
            Text: """
            ${text.substring(0, 30000)}
            """
            
            CRITICAL:
            1. Ensure options[correctAnswerIndex] is correct.
            2. Keep text concise.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: questionSchema
        }
      }
    });

    const rawQuestions = JSON.parse(response.text || "[]");
    return rawQuestions.map((q: any, index: number) => ({
      id: `extracted-${Date.now()}-${index}`,
      text: q.text,
      options: q.options,
      correctAnswerIndex: q.correctAnswerIndex,
      explanation: q.explanation,
      subject: subject,
      topic: topic,
      difficulty: q.difficulty || 'Medium',
    }));
  } catch (e) {
    console.error("Error extracting questions:", e);
    return [];
  }
};

export const generateQuestions = async (
  subject: Subject,
  topic: string,
  exam: ExamType,
  difficulty: string,
  count: number = 3,
  customContext: string = ""
): Promise<Question[]> => {

  // 1. Try Fetching from Persistent Question Bank
  const dbQuestions = await fetchQuestionsFromBank(subject, topic, difficulty, count);
  if (dbQuestions.length >= count) {
    console.log("Served questions from DB Bank");
    return dbQuestions;
  }

  // 2. Fallback to Live Generation (RAG)
  console.log("Not enough DB questions, generating live...");

  const modelId = "gemini-2.5-flash";
  const examInstruction = getExamInstruction(exam);

  // ... (rest of RAG logic)
  let vectorContext = "";
  try {
    const topicEmbedding = await generateEmbedding(`${subject} ${topic} concepts`);
    const similarDocs = await searchSimilarDocuments(topicEmbedding, 0.5, 3);

    if (similarDocs && similarDocs.length > 0) {
      vectorContext = similarDocs.map((doc: any) => doc.content).join("\n\n");
    }
  } catch (e) {
    console.warn("RAG Search failed:", e);
  }

  let contextInstruction = "";
  const combinedKnowledge = `${vectorContext}\n\n${customContext}`;

  if (combinedKnowledge.trim().length > 10) {
    contextInstruction = `
      IMPORTANT KNOWLEDGE BASE:
      Use the following material to frame the questions. If the material covers "${topic}", STRICTLY use it.
      
      Study Material: """
      ${combinedKnowledge.substring(0, 25000)} 
      """
      `;
  }

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: `Generate ${count} multiple-choice questions.
      Subject: ${subject}. Topic: ${topic}.
      Exam Context: ${exam}. Target Level: ${difficulty}.
      ${examInstruction}
      ${contextInstruction}
      
      CRITICAL INSTRUCTIONS FOR ACCURACY:
      1. VERIFICATION STEP: Before creating JSON, solve the question yourself.
      2. Ensure options[correctAnswerIndex] is UNDOUBTEDLY the correct answer.
      3. If the question involves calculation, double-check the result.
      4. Question text MUST be under 25 words.
      5. Explanation MUST be under 15 words.
      6. Options MUST be short.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: questionSchema
        },
        systemInstruction: "You are an expert exam setter. Generate strictly valid JSON. Verify that the correctAnswerIndex matches the correct option content exactly.",
      },
    });

    const text = response.text;
    if (!text) return [];

    const rawQuestions = JSON.parse(text);

    return rawQuestions.map((q: any, index: number) => ({
      id: `${subject}-${Date.now()}-${index}`,
      text: q.text,
      options: q.options,
      correctAnswerIndex: q.correctAnswerIndex,
      explanation: q.explanation,
      subject: subject,
      topic: q.topic || topic,
      difficulty: q.difficulty || difficulty,
    }));
  } catch (error) {
    console.error("Error generating questions:", error);
    return [
      {
        id: "fallback-1",
        text: `Practice Question for ${topic} (${subject})`,
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctAnswerIndex: 0,
        explanation: "AI service temporary unavailable. Please try again.",
        subject: subject,
        topic: topic,
        difficulty: "Easy"
      }
    ];
  }
};

export const generateMockExam = async (exam: ExamType, questionCount: number = 15): Promise<Question[]> => {
  const modelId = "gemini-2.5-flash";
  const examInstruction = getExamInstruction(exam);

  let qSplit = { quant: 0.35, verbal: 0.35, logic: 0.30 };
  if (exam === ExamType.PGCET_MCA) qSplit = { quant: 0.4, verbal: 0.2, logic: 0.2 };

  const quantCount = Math.floor(questionCount * qSplit.quant);
  const verbalCount = Math.floor(questionCount * qSplit.verbal);
  const logicCount = questionCount - quantCount - verbalCount;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: `Generate a mock exam with ${questionCount} questions for ${exam}.
            Distribution: ${quantCount} Quant, ${logicCount} Logic, ${verbalCount} Verbal/GK.
            ${examInstruction}
            Mix: 30% Easy, 50% Medium, 20% Hard.
            
            CRITICAL:
            - Verify 'correctAnswerIndex' points to the right option.
            - Keep text concise.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: questionSchema
        },
        systemInstruction: "You are an exam setter. Accuracy is paramount. Double check correct answer indices."
      }
    });

    const text = response.text;
    if (!text) return [];

    const rawQuestions = JSON.parse(text);
    return rawQuestions.map((q: any, index: number) => ({
      id: `mock-${Date.now()}-${index}`,
      text: q.text,
      options: q.options,
      correctAnswerIndex: q.correctAnswerIndex,
      explanation: q.explanation,
      subject: q.subject || Subject.QUANT,
      topic: q.topic || 'General',
      difficulty: q.difficulty || 'Medium',
    }));

  } catch (error) {
    console.error("Error generating mock:", error);
    return [];
  }
}

export const getAIExplanation = async (question: Question, userAnswerIndex: number): Promise<string> => {
  const modelId = "gemini-2.5-flash";
  const userAnswer = question.options[userAnswerIndex];
  const correctAnswer = question.options[question.correctAnswerIndex];

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: `Q: ${question.text}
      Correct: ${correctAnswer}
      Wrong User Answer: ${userAnswer}
      Explain mistake in 15 words.`,
    });

    return response.text || "Check the concept and try again.";
  } catch (error) {
    return question.explanation;
  }
};

export const generateStudyPlan = async (exam: ExamType, examDate: string): Promise<string> => {
  const modelId = "gemini-2.5-flash";
  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: `1-sentence motivating tip for ${exam}.`
    });
    return response.text || "Consistency is key.";
  } catch (e) {
    return "Practice daily.";
  }
}

export const generateConceptGuide = async (subject: Subject, topic: string): Promise<GuideData> => {
  const modelId = "gemini-2.5-flash";
  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: `Create a study guide for "${topic}" (${subject}).
            6 cards: Concept, Formula, Example, Mistake, Tip, Drill.
            Constraint: Text max 150 chars per card. Use Emojis.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: guideSchema
      }
    });

    const text = response.text;
    if (text) return JSON.parse(text);
    throw new Error("No text");
  } catch (e) {
    return {
      title: topic,
      cards: [
        { heading: "Concept", content: "Master the basics first.", example: "Review definitions." },
        { heading: "Formula", content: "Memorize key formulas.", example: "Write them down." },
        { heading: "Practice", content: "Solve 10 questions daily.", example: "Start now." }
      ]
    }
  }
}
