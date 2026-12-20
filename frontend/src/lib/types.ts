export type Role = 'student' | 'teacher' | 'admin';
export type Lang = 'en' | 'rw';
export type TaskType = 'code-fix' | 'spreadsheet' | 'fact-check' | 'phishing';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  preferredLanguage: Lang;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface AcademySummary {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  icon: string;
  description: string;
  level: string;
  lessonCount: number;
  missionCount: number;
}

export interface MissionStats {
  best: number;
  passed: boolean;
  attempts: number;
}

export interface MissionListItem {
  id: string;
  title: string;
  brief: string;
  taskType: TaskType;
  skill: string;
  difficulty: string;
  lessonId: string | null;
  stats: MissionStats;
}

export interface LessonListItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  order: number;
  completed: boolean;
}

export interface AcademyDetail {
  academy: AcademySummary;
  lessons: LessonListItem[];
  missions: MissionListItem[];
}

export interface LessonBlock {
  type: 'p' | 'h' | 'ul' | 'tip' | 'code';
  text?: string;
  items?: string[];
}

export interface LessonDetail {
  lesson: { id: string; title: string; summary: string; objectives: string[]; minutes: number; blocks: LessonBlock[] };
  academy: { slug: string; title: string };
  completed: boolean;
  missions: MissionListItem[];
}

export interface FeedbackItem {
  id: string;
  label: string;
  correct: boolean;
  message: string;
}

export interface MissionDetail {
  mission: {
    id: string;
    title: string;
    brief: string;
    instructions: string[];
    taskType: TaskType;
    skill: string;
    difficulty: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    config: any;
    passScore: number;
    hintCount: number;
    academy: { slug: string; title: string };
    lesson: { id: string; title: string } | null;
  };
  stats: MissionStats;
  lastAttempt: { score: number; passed: boolean; feedback: FeedbackItem[] } | null;
}

export interface SubmitResult {
  score: number;
  passed: boolean;
  passScore: number;
  attempt: number;
  feedback: FeedbackItem[];
  skill: { id: string; skill: string; verifyCode: string; isNew: boolean } | null;
}

export interface ProgressData {
  stats: { missionsCompleted: number; skillsEarned: number; streakDays: number; progressPercent: number; lessonsCompleted: number };
  academies: {
    slug: string;
    title: string;
    icon: string;
    tagline: string;
    lessonsTotal: number;
    lessonsDone: number;
    missionsTotal: number;
    missionsPassed: number;
    percent: number;
  }[];
  recommended: { missionId: string; title: string; academySlug: string; reason: string } | null;
  gaps: { missionId: string; title: string; bestScore: number }[];
  recent: { missionId: string; title: string; score: number; passed: boolean; at: string }[];
}

export interface PassportRecord {
  id: string;
  skill: string;
  score: number;
  evidence: string;
  achievedAt: string;
  verifyCode: string;
  missionTitle: string;
  academy: { slug: string; title: string; icon: string };
}

export interface VerifyResult {
  valid: boolean;
  student: string;
  skill: string;
  score: number;
  evidence: string;
  achievedAt: string;
  mission: string;
  academy: string;
  verifyCode: string;
}

export interface CoachReply {
  reply: string;
  source: 'ai' | 'rule-based';
  label: string;
}

export interface TeacherStudent {
  id: string;
  name: string;
  email: string;
  attempts: number;
  skills: number;
  avgScore: number | null;
  completion: number;
  lastActive: string | null;
}

export interface TeacherMission {
  id: string;
  title: string;
  skill: string;
  attempts: number;
  students: number;
  avgScore: number | null;
  passRate: number | null;
  commonMisses: { label: string; misses: number }[];
}
