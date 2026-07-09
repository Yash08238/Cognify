// ============================================================
// App-level Types
// ============================================================

export interface NavItem {
  title: string
  href: string
  icon: string
  badge?: string | number
  children?: NavItem[]
}

export interface DashboardStats {
  totalXp: number
  level: number
  xpProgress: number
  nextLevelXp: number
  streak: number
  totalStudyTime: number
  materialsCount: number
  quizzesCompleted: number
  averageScore: number
}

export interface ActivityItem {
  id: string
  type: 'quiz' | 'flashcard' | 'material' | 'notes' | 'interview' | 'project'
  title: string
  description: string
  timestamp: string
  score?: number
  icon: string
}

export interface ChartDataPoint {
  date: string
  value: number
  label?: string
}

export interface WeeklyProgress {
  day: string
  studyTime: number
  xpEarned: number
  quizzes: number
}

export interface TopicMastery {
  topic: string
  score: number
  questionsAttempted: number
  lastPracticed: string
}

export interface FlashcardReviewSession {
  deckId: string
  cards: FlashcardCard[]
  currentIndex: number
  knownIds: string[]
  unknownIds: string[]
}

export interface FlashcardCard {
  id: string
  front: string
  back: string
  hint?: string
  difficulty: 'easy' | 'medium' | 'hard'
  status?: 'known' | 'unknown' | 'reviewing'
}

export interface QuizSession {
  quizId: string
  questions: QuizSessionQuestion[]
  currentIndex: number
  answers: Record<string, string>
  startTime: Date
  isCompleted: boolean
}

export interface QuizSessionQuestion {
  id: string
  question: string
  type: 'mcq' | 'true_false' | 'fill_blank' | 'subjective'
  options?: string[]
  correctAnswer: string
  explanation: string
  userAnswer?: string
  isCorrect?: boolean
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  isLoading?: boolean
}

export interface UploadProgress {
  fileName: string
  progress: number
  status: 'uploading' | 'processing' | 'done' | 'error'
  error?: string
}

export interface SidebarLink {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string | number
}

export type ThemeMode = 'light' | 'dark' | 'system'

export interface UserSettings {
  theme: ThemeMode
  emailNotifications: boolean
  pushNotifications: boolean
  weeklyReport: boolean
  studyReminders: boolean
}

export interface PortfolioProject {
  id: string
  title: string
  description: string
  techStack: string[]
  githubUrl?: string
  liveUrl?: string
  imageUrl?: string
}

export interface AdminStats {
  totalUsers: number
  activeUsers: number
  newUsersThisWeek: number
  totalMaterials: number
  totalQuizzes: number
  totalAiInteractions: number
  averageXp: number
  userGrowth: ChartDataPoint[]
}
