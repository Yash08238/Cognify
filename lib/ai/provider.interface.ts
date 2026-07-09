// ============================================================
// AI Provider Interface — Provider Abstraction Layer
// Cognify supports multiple AI providers via this interface
// ============================================================

export interface NotesOptions {
  style: 'summary' | 'detailed' | 'cheatsheet' | 'formula'
  topic?: string
}

export interface NotesResult {
  summary: string
  keyConcepts: Array<{ term: string; definition: string }>
  importantPoints: string[]
  formulaSheet?: string
  cheatSheet?: string
  fullNotes?: string
}

export interface FlashcardItem {
  front: string
  back: string
  hint?: string
  difficulty: 'easy' | 'medium' | 'hard'
}

export interface QuizOptions {
  questionCount: number
  difficulty: 'easy' | 'medium' | 'hard'
  types: Array<'mcq' | 'true_false' | 'fill_blank' | 'subjective'>
  topic?: string
}

export interface QuizQuestion {
  question: string
  type: 'mcq' | 'true_false' | 'fill_blank' | 'subjective'
  options?: string[]
  correctAnswer: string
  explanation: string
}

export interface QuizResult {
  title: string
  questions: QuizQuestion[]
}

export interface Message {
  role: 'user' | 'assistant'
  content: string
}

export interface RoadmapNode {
  id: string
  title: string
  description: string
  type: 'topic' | 'project' | 'resource'
  duration: string
  resources?: string[]
  children?: string[]
}

export interface Roadmap {
  title: string
  description: string
  estimatedWeeks: number
  nodes: RoadmapNode[]
}

export interface ExamPlan {
  title: string
  totalWeeks: number
  hoursPerDay: number
  phases: Array<{
    name: string
    weeks: number
    topics: Array<{ name: string; hours: number; priority: 'high' | 'medium' | 'low' }>
  }>
  weeklySchedule: Record<string, string[]>
  mockTestSchedule: Array<{ week: number; type: string }>
}

export interface SkillGapAnalysis {
  targetRole: string
  currentSkillsScore: number
  requiredSkills: Array<{ skill: string; required: number; current: number; gap: number }>
  prioritizedLearningPath: string[]
  estimatedTimeToReady: string
  recommendations: string[]
}

export interface ResumeAnalysis {
  overallScore: number
  atsScore: number
  sections: {
    summary: { score: number; feedback: string }
    experience: { score: number; feedback: string }
    skills: { score: number; feedback: string }
    education: { score: number; feedback: string }
    formatting: { score: number; feedback: string }
  }
  strengths: string[]
  improvements: string[]
  missingKeywords: string[]
  recommendations: string
}

export interface InterviewQuestion {
  question: string
  category: string
  difficulty: 'easy' | 'medium' | 'hard'
  sampleAnswer?: string
  followUpQuestions?: string[]
}

export interface InterviewFeedback {
  score: number
  strengths: string[]
  improvements: string[]
  detailedFeedback: string
  suggestedAnswer: string
}

export interface ProjectIdea {
  title: string
  description: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  techStack: string[]
  features: string[]
  roadmap: Array<{ phase: string; tasks: string[]; duration: string }>
  estimatedHours: number
  learningOutcomes: string[]
  category: string
}

// ============================================================
// ABSTRACT AI PROVIDER INTERFACE
// Implement this interface for any AI provider
// ============================================================
export interface AIProvider {
  /**
   * Generate structured notes from text content
   */
  generateNotes(content: string, options: NotesOptions): Promise<NotesResult>

  /**
   * Generate flashcards from text content
   */
  generateFlashcards(content: string, count: number, topic?: string): Promise<FlashcardItem[]>

  /**
   * Generate a quiz from text content
   */
  generateQuiz(content: string, options: QuizOptions): Promise<QuizResult>

  /**
   * Chat with AI tutor (context-aware)
   */
  chat(messages: Message[], systemContext?: string): Promise<string>

  /**
   * Generate a learning roadmap for a topic
   */
  generateRoadmap(topic: string, level: string, goal?: string): Promise<Roadmap>

  /**
   * Generate an exam study plan
   */
  generateExamPlan(
    examName: string,
    examDate: string,
    currentLevel: string,
    hoursPerDay: number
  ): Promise<ExamPlan>

  /**
   * Analyze skill gaps for a target role
   */
  analyzeSkillGap(
    currentSkills: Array<{ name: string; level: number }>,
    targetRole: string
  ): Promise<SkillGapAnalysis>

  /**
   * Analyze a resume for a target role
   */
  analyzeResume(resumeText: string, targetRole?: string): Promise<ResumeAnalysis>

  /**
   * Generate interview questions for a role and type
   */
  generateInterviewQuestions(
    role: string,
    type: 'technical' | 'hr' | 'behavioral',
    difficulty: 'easy' | 'medium' | 'hard',
    count: number
  ): Promise<InterviewQuestion[]>

  /**
   * Evaluate an interview answer and provide feedback
   */
  evaluateInterviewAnswer(
    question: string,
    answer: string,
    role: string
  ): Promise<InterviewFeedback>

  /**
   * Generate a project idea based on skills and level
   */
  generateProjectIdea(
    skills: string[],
    level: 'beginner' | 'intermediate' | 'advanced',
    category?: string
  ): Promise<ProjectIdea>
}
