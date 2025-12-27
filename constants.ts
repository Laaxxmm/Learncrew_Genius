
import { ExamType, Subject, LeaderboardEntry } from './types';

export const EXAMS = Object.values(ExamType);

export const SECURITY_QUESTIONS = [
  "What was the name of your first pet?",
  "What is your mother's maiden name?",
  "What was the first car you owned?",
  "What city were you born in?",
  "What is the name of your favorite teacher?"
];

// Define which subjects are included in which exam based on the provided charts
export const EXAM_SYLLABUS: Record<string, Subject[]> = {
  [ExamType.CAT]: [Subject.QUANT, Subject.LOGIC, Subject.DATA_INTERPRETATION, Subject.VERBAL],
  [ExamType.XAT]: [Subject.QUANT, Subject.LOGIC, Subject.DATA_INTERPRETATION, Subject.VERBAL, Subject.DECISION_MAKING, Subject.STATIC_GK, Subject.CURRENT_AFFAIRS],
  [ExamType.MAT]: [Subject.QUANT, Subject.LOGIC, Subject.DATA_INTERPRETATION, Subject.VERBAL, Subject.STATIC_GK, Subject.CURRENT_AFFAIRS],
  [ExamType.ATMA]: [Subject.QUANT, Subject.LOGIC, Subject.DATA_INTERPRETATION, Subject.VERBAL],
  [ExamType.CMAT]: [Subject.QUANT, Subject.LOGIC, Subject.DATA_INTERPRETATION, Subject.VERBAL, Subject.STATIC_GK, Subject.CURRENT_AFFAIRS, Subject.INNOVATION],
  [ExamType.NMAT]: [Subject.QUANT, Subject.LOGIC, Subject.DATA_INTERPRETATION, Subject.VERBAL],
  [ExamType.SNAP]: [Subject.QUANT, Subject.LOGIC, Subject.DATA_INTERPRETATION, Subject.VERBAL],
  [ExamType.PGCET_MBA]: [Subject.QUANT, Subject.LOGIC, Subject.VERBAL, Subject.STATIC_GK, Subject.CURRENT_AFFAIRS, Subject.COMPUTER],
  [ExamType.PGCET_MCA]: [Subject.MATH, Subject.LOGIC, Subject.VERBAL, Subject.COMPUTER, Subject.STATIC_GK],
  [ExamType.APICET]: [Subject.QUANT, Subject.LOGIC, Subject.DATA_INTERPRETATION, Subject.VERBAL],
  [ExamType.TSICET]: [Subject.QUANT, Subject.LOGIC, Subject.DATA_INTERPRETATION, Subject.VERBAL],
  [ExamType.TANCET]: [Subject.QUANT, Subject.LOGIC, Subject.DATA_INTERPRETATION, Subject.VERBAL],
  [ExamType.MAHCET]: [Subject.QUANT, Subject.LOGIC, Subject.ABSTRACT_REASONING, Subject.DATA_INTERPRETATION, Subject.VERBAL],
  [ExamType.KMAT]: [Subject.QUANT, Subject.LOGIC, Subject.VERBAL],
  // Default fallback
  'DEFAULT': [Subject.QUANT, Subject.LOGIC, Subject.VERBAL]
};

export const getSyllabusForExam = (exam: ExamType): Subject[] => {
  return EXAM_SYLLABUS[exam] || EXAM_SYLLABUS['DEFAULT'];
};

// Icons mapping for Dashboard
export const SUBJECT_ICONS: Record<Subject, string> = {
    [Subject.QUANT]: 'Calculator',
    [Subject.LOGIC]: 'Brain',
    [Subject.DATA_INTERPRETATION]: 'BarChart',
    [Subject.VERBAL]: 'BookOpen',
    [Subject.ABSTRACT_REASONING]: 'Shapes',
    [Subject.DECISION_MAKING]: 'Scale',
    [Subject.INNOVATION]: 'Lightbulb',
    [Subject.MATH]: 'Sigma',
    [Subject.CURRENT_AFFAIRS]: 'Globe',
    [Subject.STATIC_GK]: 'Landmark',
    [Subject.COMPUTER]: 'Monitor',
};

// Granular topics derived strictly from the provided syllabus images
export const SUBJECT_TOPICS: Record<Subject, string[]> = {
  [Subject.QUANT]: [
    'Arithmetic: Percentages', 'Arithmetic: Profit & Loss', 'Arithmetic: Simple & Compound Interest', 
    'Arithmetic: Ratio & Proportion', 'Arithmetic: Mixtures & Alligation', 
    'Arithmetic: Time, Speed & Distance', 'Arithmetic: Time & Work', 'Arithmetic: Averages',
    'Number System: Divisibility & Factors', 'Number System: Base Systems', 'Number System: Remainders',
    'Algebra: Linear & Quadratic Equations', 'Algebra: Inequalities', 'Algebra: Functions & Logs', 
    'Algebra: Progressions (AP/GP/HP)', 'Algebra: Binomial Theorem',
    'Geometry: Triangles & Circles', 'Geometry: Polygons & Quadrilaterals', 'Geometry: Coordinate Geometry', 'Mensuration (2D & 3D)',
    'Modern Math: Permutation & Combination', 'Modern Math: Probability', 'Set Theory',
    'Trigonometry (Heights & Distances)', 'Statistics Basics (Mean/Median/Mode)'
  ],
  [Subject.LOGIC]: [
    'Arrangements (Linear/Circular)', 'Games & Tournaments', 'Distribution & Grouping', 
    'Constraint-based Puzzles', 'Venn Diagrams', 'Networks & Graphs',
    'Family Tree & Blood Relations', 'Coding & Decoding', 'Direction Sense', 
    'Series (Number/Letter)', 'Syllogisms', 'Input-Output', 'Clocks & Calendars',
    'Critical Reasoning: Statement-Assumption', 'Critical Reasoning: Statement-Conclusion', 
    'Critical Reasoning: Strong/Weak Arguments', 'Critical Reasoning: Cause & Effect'
  ],
  [Subject.DATA_INTERPRETATION]: [
    'Tables', 'Bar Graphs', 'Line Charts', 'Pie Charts', 
    'Mixed Graphs', 'Caselets', 'Data Sufficiency', 'Data Comparison'
  ],
  [Subject.VERBAL]: [
    'Reading Comprehension (Inference/Tone)', 'Reading Comprehension (Main Idea)', 
    'Para-jumbles (TITA)', 'Odd Sentence Out', 'Para-summary', 'Para-completion',
    'Grammar: Spotting Errors', 'Grammar: Sentence Correction', 'Grammar: Usage',
    'Vocabulary: Synonyms & Antonyms', 'Vocabulary: Contextual Usage', 
    'One Word Substitution', 'Idioms & Phrases', 'Analogies', 
    'Business/Official Terminology', 'Poem Comprehension'
  ],
  [Subject.ABSTRACT_REASONING]: [
    'Visual Patterns', 'Series Completion (Visual)', 'Odd One Out (Visual)', 'Analogies (Visual)'
  ],
  [Subject.DECISION_MAKING]: [
    'Ethical Dilemmas', 'Business Situations', 'HR Issues', 'Resource Allocation', 'Management Decisions'
  ],
  [Subject.INNOVATION]: [
    'Entrepreneurship Concepts', 'Startup Ecosystem', 'Innovation Management', 'Intellectual Property Rights (IPR)', 'Business Awareness'
  ],
  [Subject.MATH]: [
    'Matrices & Determinants', 'Boolean Algebra', 'Computer-related Math', 
    'Limits & Continuity', 'Differentiation & Integration', 'Vectors', 
    'Coordinate Geometry', 'Trigonometry', 'Probability & Statistics'
  ],
  [Subject.CURRENT_AFFAIRS]: [
    'National Events', 'International Events', 'Business News', 'Economic Survey', 
    'Union Budget', 'Sports', 'Awards & Honours', 'Books & Authors', 'Appointments'
  ],
  [Subject.STATIC_GK]: [
    'History & Geography', 'Indian Constitution', 'Economy & Finance', 
    'Science & Technology', 'Corporate GK (Brands/Logos)', 'Inventions & Discoveries'
  ],
  [Subject.COMPUTER]: [
    'Computer Basics (CPU/Memory/Devices)', 'Operating Systems', 'Data Representation (Binary/Hex)', 
    'Computer Networks', 'Internet Basics', 'DBMS Basics', 'MS Office', 'Software & Hardware'
  ]
};

export const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, name: "Priya Sharma", xp: 1250, isUser: false, avatarSeed: 1 },
  { rank: 2, name: "Rahul Verma", xp: 1100, isUser: false, avatarSeed: 2 },
  { rank: 3, name: "Ankit Singh", xp: 950, isUser: false, avatarSeed: 3 },
  { rank: 4, name: "Sneha Gupta", xp: 820, isUser: false, avatarSeed: 4 },
  { rank: 5, name: "You", xp: 0, isUser: true, avatarSeed: 99 }, 
  { rank: 6, name: "Vikram R", xp: 750, isUser: false, avatarSeed: 6 },
  { rank: 7, name: "Arun Kumar", xp: 600, isUser: false, avatarSeed: 7 },
];

export const MOTIVATIONAL_MESSAGES = [
  "Mistakes help you learn!",
  "Keep going, you're doing great!",
  "Every expert was once a beginner.",
  "Consistency is key to success!",
  "Small steps every day lead to big results."
];
