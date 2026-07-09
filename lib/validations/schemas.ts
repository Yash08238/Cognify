import { z } from 'zod'

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const signupSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters').max(50, 'Name too long'),
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain uppercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
})

// Profile schema
export const profileSchema = z.object({
  fullName: z.string().min(2).max(50),
  bio: z.string().max(500).optional(),
  avatarUrl: z.string().url().optional().or(z.literal('')),
})

// Learning material schema
export const learningMaterialSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  type: z.enum(['pdf', 'docx', 'txt', 'url', 'youtube', 'text']),
  content: z.string().optional(),
  sourceUrl: z.string().url().optional().or(z.literal('')),
  tags: z.array(z.string()).optional(),
})

// Quiz generation schema
export const quizGenerationSchema = z.object({
  materialId: z.string().uuid().optional(),
  topic: z.string().min(1).optional(),
  questionCount: z.number().min(3).max(30).default(10),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  types: z.array(z.enum(['mcq', 'true_false', 'fill_blank', 'subjective'])).min(1),
})

// Flashcard generation schema
export const flashcardGenerationSchema = z.object({
  materialId: z.string().uuid().optional(),
  topic: z.string().optional(),
  count: z.number().min(5).max(50).default(20),
})

// Notes generation schema
export const notesGenerationSchema = z.object({
  materialId: z.string().uuid().optional(),
  content: z.string().optional(),
  style: z.enum(['summary', 'detailed', 'cheatsheet', 'formula']).default('detailed'),
  topic: z.string().optional(),
})

// Exam plan schema
export const examPlanSchema = z.object({
  examName: z.string().min(1, 'Select an exam'),
  examDate: z.string().min(1, 'Exam date is required'),
  currentLevel: z.enum(['beginner', 'intermediate', 'advanced']),
  hoursPerDay: z.number().min(1).max(16),
})

// Career goal schema
export const careerGoalSchema = z.object({
  targetRole: z.string().min(2, 'Target role is required').max(100),
  targetCompany: z.string().max(100).optional(),
  targetTimeline: z.number().min(1).max(60).optional(),
  description: z.string().max(500).optional(),
})

// Interview session schema
export const interviewSessionSchema = z.object({
  role: z.string().min(2, 'Role is required').max(100),
  type: z.enum(['technical', 'hr', 'behavioral']),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  questionCount: z.number().min(3).max(20).default(10),
})

// Project generation schema
export const projectGenerationSchema = z.object({
  skills: z.array(z.string()).min(1, 'Select at least one skill'),
  level: z.enum(['beginner', 'intermediate', 'advanced']),
  category: z.string().optional(),
})

// Resume analysis schema
export const resumeAnalysisSchema = z.object({
  targetRole: z.string().max(100).optional(),
})

// AI tutor chat schema
export const chatMessageSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty').max(2000),
  sessionId: z.string().optional(),
})

export type LoginInput = z.infer<typeof loginSchema>
export type SignupInput = z.infer<typeof signupSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type ProfileInput = z.infer<typeof profileSchema>
export type LearningMaterialInput = z.infer<typeof learningMaterialSchema>
export type QuizGenerationInput = z.infer<typeof quizGenerationSchema>
export type FlashcardGenerationInput = z.infer<typeof flashcardGenerationSchema>
export type NotesGenerationInput = z.infer<typeof notesGenerationSchema>
export type ExamPlanInput = z.infer<typeof examPlanSchema>
export type CareerGoalInput = z.infer<typeof careerGoalSchema>
export type InterviewSessionInput = z.infer<typeof interviewSessionSchema>
export type ProjectGenerationInput = z.infer<typeof projectGenerationSchema>
export type ResumeAnalysisInput = z.infer<typeof resumeAnalysisSchema>
export type ChatMessageInput = z.infer<typeof chatMessageSchema>
