import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  AcademyDetail,
  AcademySummary,
  AuthResponse,
  CoachReply,
  Lang,
  LessonDetail,
  MissionDetail,
  MissionListItem,
  PassportRecord,
  ProgressData,
  SubmitResult,
  TeacherMission,
  TeacherStudent,
  User,
  VerifyResult,
} from '@/lib/types';
import type { AuthState } from './authSlice';

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as { auth: AuthState }).auth.token;
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  keepUnusedDataFor: 300,
  refetchOnFocus: false,
  refetchOnReconnect: true,
  tagTypes: ['Progress', 'Passport', 'Mission', 'Academy', 'Lesson', 'Teacher'],
  endpoints: (b) => ({
    login: b.mutation<AuthResponse, { email: string; password: string }>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    register: b.mutation<
      AuthResponse,
      { name: string; email: string; password: string; preferredLanguage: Lang; role?: 'student' | 'teacher'; inviteCode?: string }
    >({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
    }),
    me: b.query<{ user: User }, void>({ query: () => '/auth/me' }),

    academies: b.query<{ academies: AcademySummary[] }, void>({ query: () => '/academies', providesTags: ['Academy'] }),
    academy: b.query<AcademyDetail, string>({ query: (slug) => `/academies/${slug}`, providesTags: ['Academy', 'Lesson', 'Mission'] }),
    lesson: b.query<LessonDetail, string>({ query: (id) => `/lessons/${id}`, providesTags: ['Lesson', 'Mission'] }),
    completeLesson: b.mutation<{ completed: boolean }, string>({
      query: (id) => ({ url: `/lessons/${id}/complete`, method: 'POST' }),
      invalidatesTags: ['Lesson', 'Academy', 'Progress'],
    }),

    missions: b.query<{ missions: MissionListItem[] }, void>({ query: () => '/missions', providesTags: ['Mission'] }),
    mission: b.query<MissionDetail, string>({ query: (id) => `/missions/${id}`, providesTags: ['Mission'] }),
    submitMission: b.mutation<SubmitResult, { id: string; answer: unknown }>({
      query: ({ id, answer }) => ({ url: `/missions/${id}/submit`, method: 'POST', body: { answer } }),
      invalidatesTags: ['Mission', 'Progress', 'Passport', 'Academy', 'Lesson', 'Teacher'],
    }),

    progress: b.query<ProgressData, void>({ query: () => '/progress/me', providesTags: ['Progress'] }),
    passport: b.query<{ student: { name: string }; records: PassportRecord[] }, void>({
      query: () => '/passport/me',
      providesTags: ['Passport'],
    }),
    verify: b.query<VerifyResult, string>({ query: (code) => `/passport/verify/${encodeURIComponent(code)}` }),

    coach: b.mutation<
      CoachReply,
      { message: string; missionId?: string; lessonId?: string; hintLevel: number; language: Lang }
    >({
      query: (body) => ({ url: '/ai/coach', method: 'POST', body }),
    }),

    teacherStudents: b.query<{ totalMissions: number; students: TeacherStudent[] }, void>({
      query: () => '/teacher/students',
      providesTags: ['Teacher'],
    }),
    teacherMissions: b.query<{ missions: TeacherMission[] }, void>({ query: () => '/teacher/missions', providesTags: ['Teacher'] }),
    teacherStudent: b.query<{
      student: { id: string; name: string; email: string };
      skills: { skill: string; score: number; verifyCode: string }[];
      attempts: { id: string; missionId: string; missionTitle: string; score: number; passed: boolean; createdAt: string; missed: string[] }[];
    }, string>({ query: (id) => `/teacher/students/${id}`, providesTags: ['Teacher'] }),
    sendTeacherNote: b.mutation<{ ok: boolean }, { studentId: string; message: string; missionId?: string }>({
      query: ({ studentId, ...body }) => ({ url: `/teacher/students/${studentId}/note`, method: 'POST', body }),
    }),
    dismissTeacherNote: b.mutation<{ ok: boolean }, void>({
      query: () => ({ url: '/progress/note', method: 'DELETE' }),
      invalidatesTags: ['Progress'],
    }),
      query: () => '/teacher/missions',
      providesTags: ['Teacher'],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useAcademiesQuery,
  useAcademyQuery,
  useLessonQuery,
  useCompleteLessonMutation,
  useMissionsQuery,
  useMissionQuery,
  useSubmitMissionMutation,
  useProgressQuery,
  usePassportQuery,
  useVerifyQuery,
  useCoachMutation,
  useTeacherStudentsQuery,
  useTeacherMissionsQuery,
  useTeacherStudentQuery,
  useSendTeacherNoteMutation,
  useDismissTeacherNoteMutation,
} = api;

/** Turn an RTK Query error into a readable message. */
export function errorMessage(err: unknown): string {
  const e = err as { status?: number | string; data?: { error?: string } } | undefined;
  if (!e) return 'Something went wrong.';
  if (e.data?.error) return e.data.error;
  if (e.status === 'FETCH_ERROR') return 'Cannot reach the server. Check your connection and try again.';
  return 'Something went wrong. Please try again.';
}

