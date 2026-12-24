import type { Timestamp } from 'firebase/firestore';

export type AppPage = 'home' | 'success' | 'exam' | 'login' | 'admin';

export type ExamWindowStatus = 'upcoming' | 'live' | 'ended' | 'expired';

export interface McqQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface ExamDoc {
  id: string;
  title: string;
  subject: string;
  description: string;
  startTime: string; // ISO-8601 string
  endTime: string;   // ISO-8601 string
  durationMinutes: number;
  negativeMarking: boolean;
  negativeMarkValue: number;
  isPublished: boolean;
  questionCount: number;
  questions: McqQuestion[];
  createdBy: string;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface ExamDraftInput {
  title: string;
  subject: string;
  description: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  negativeMarking: boolean;
  negativeMarkValue: number;
  isPublished: boolean;
  questions: McqQuestion[];
}

export interface ExamResultDoc {
  id: string;
  examId: string;
  examTitle: string;
  userId: string;
  studentName: string;
  rollNumber: string;
  mobileNumber?: string;
  score: number;
  maxScore: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  negativeMarks: number;
  negativeMarking: boolean;
  negativeMarkValue: number;
  answers: number[];
  timeTakenSeconds: number;
  autoSubmitted: boolean;
  submittedAt?: Timestamp | Date | null;
}

export interface AdminSettingsDoc {
  pinEnabled: boolean;
  pinHash: string;
  coachingPhone?: string;
  updatedAt?: Timestamp | Date | null;
}

export interface SuccessStudent {
  id: string;
  name: string;
  college: string;
  collegeCode: 'DMC' | 'SSMC' | 'CMC' | 'SOMC' | 'MMC' | 'RMC' | 'ShSMC';
  meritPosition: string;
  batch: string;
  quote: string;
  image?: string;
  initials: string;
  featured: boolean;
}

export interface EventGuest {
  name: string;
  role: string;
  credentials: string;
  isChiefGuest?: boolean;
}

export interface EventAchiever {
  merit: string;
  name: string;
}

export interface CoachingEvent {
  id: string;
  title: string;
  subtitle?: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  category: string;
  summary: string;
  posterImage?: string;
  detailImage?: string;
  mcqTopics?: { batch: string; syllabus: string }[];
  prizes?: string[];
  guests?: EventGuest[];
  achievers?: EventAchiever[];
  contacts?: string[];
}

export type MaterialType = 'pdf' | 'video' | 'note' | 'link';

export interface MaterialDoc {
  id: string;
  title: string;
  subject: string;
  description: string;
  url: string;
  type: MaterialType;
  createdBy: string;
  createdAt?: Timestamp | Date | null;
}

export interface ClassResultDoc {
  id: string;
  title: string;
  subject: string;
  studentName: string;
  rollNumber: string;
  score: number;
  totalMarks: number;
  rank: string;
  examDate: string;
  createdBy: string;
  createdAt?: Timestamp | Date | null;
}

export interface BatchSchedule {
  id: string;
  batchName: string;
  target: string;
  days: string;
  time: string;
  room: string;
  status: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}
