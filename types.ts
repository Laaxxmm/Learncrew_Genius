
export enum ViewState {
  ONBOARDING = 'ONBOARDING',
  LOGIN = 'LOGIN',
  DASHBOARD = 'DASHBOARD',
  LESSON = 'LESSON',
  GUIDEBOOK = 'GUIDEBOOK',
  LEADERBOARD = 'LEADERBOARD',
  PROFILE = 'PROFILE',
  MOCK_TEST = 'MOCK_TEST',
  ADMIN = 'ADMIN',
  KNOWLEDGE_BASE = 'KNOWLEDGE_BASE',
}

export enum ExamType {
  MAT = 'MAT',
  PGCET_MBA = 'PGCET MBA',
  PGCET_MCA = 'PGCET MCA',
  SNAP = 'SNAP',
  NMAT = 'NMAT',
  APICET = 'APICET',
  TSICET = 'TSICET',
  MAHCET = 'MAHCET',
  TANCET = 'TANCET',
  KMAT = 'KMAT',
  CAT = 'CAT',
  ATMA = 'ATMA',
  XAT = 'XAT',
  CMAT = 'CMAT',
  OTHER = 'Other',
}

export enum Subject {
  QUANT = 'Quantitative Ability',
  LOGIC = 'Logical Reasoning',
  DATA_INTERPRETATION = 'Data Interpretation',
  VERBAL = 'Verbal Ability',
  ABSTRACT_REASONING = 'Abstract Reasoning',
  DECISION_MAKING = 'Decision Making',
  INNOVATION = 'Innovation & Entrepreneurship',
  MATH = 'Mathematics (MCA)',
  CURRENT_AFFAIRS = 'Current Affairs',
  STATIC_GK = 'General Knowledge',
  COMPUTER = 'Computer Awareness',
}

export interface LessonState {
  questions: Question[];
  currentQIndex: number;
  xp: number;
  hearts: number;
  subject: Subject;
  topic: string;
}

export interface KnowledgeDocument {
  id?: string;
  exam: ExamType | 'ALL';
  subject: Subject | 'ALL';
  content: string; // The actual text notes/syllabus
  addedBy: string;
  createdAt: number;
}

export interface UserProfile {
  uid?: string;
  name: string;
  phone: string;
  email?: string;
  // Removed password/securityQuestion as Auth handles security
  avatar?: string;
  exam: ExamType;
  examDate: string;
  coachingInterest: boolean;

  // Gamification
  xp: number;
  streak: number;
  gems: number;

  // Progress
  currentDay: number;
  totalDays: number;
  completedLessons: string[];
  lastPracticeDate?: string; // ISO Date string YYYY-MM-DD
  mockTestsTaken: number;
  savedLessonState: LessonState | null;

  // Settings
  isDarkMode?: boolean;

  // Local Learning Context (User specific)
  customKnowledge?: string;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  subject: Subject;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  xp: number;
  isUser: boolean;
  avatarSeed: number;
}
