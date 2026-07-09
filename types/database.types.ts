// ============================================================
// Database Types — auto-generated shape for Supabase
// ============================================================

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type UserRole = 'student' | 'admin'
export type MaterialType = 'pdf' | 'docx' | 'txt' | 'url' | 'youtube' | 'text'
export type QuestionType = 'mcq' | 'true_false' | 'fill_blank' | 'subjective'
export type Difficulty = 'easy' | 'medium' | 'hard'
export type InterviewType = 'technical' | 'hr' | 'behavioral'
export type ProjectLevel = 'beginner' | 'intermediate' | 'advanced'
export type NotificationTypeEnum = 'info' | 'success' | 'warning' | 'error' | 'achievement'

// ------------------------------------------------------------
// 1. Flat Type Aliases (Allows compatibility with index signatures)
// ------------------------------------------------------------

export type ProfileRow = {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  bio: string | null
  role: UserRole
  xp: number
  level: number
  streak_count: number
  streak_last_date: string | null
  total_study_time: number
  created_at: string
  updated_at: string
}

export type LearningMaterialRow = {
  id: string
  user_id: string
  title: string
  description: string | null
  type: MaterialType
  content: string | null
  file_url: string | null
  file_size: number | null
  source_url: string | null
  tags: string[] | null
  is_processed: boolean
  created_at: string
  updated_at: string
}

export type GeneratedNoteRow = {
  id: string
  user_id: string
  material_id: string | null
  title: string
  summary: string | null
  key_concepts: Json | null
  important_points: Json | null
  formula_sheet: string | null
  cheat_sheet: string | null
  full_notes: string | null
  topic: string | null
  created_at: string
  updated_at: string
}

export type FlashcardRow = {
  id: string
  user_id: string
  material_id: string | null
  deck_name: string
  topic: string | null
  cards: Json
  total_cards: number
  known_count: number
  unknown_count: number
  last_reviewed_at: string | null
  created_at: string
  updated_at: string
}

export type QuizRow = {
  id: string
  user_id: string
  material_id: string | null
  title: string
  topic: string | null
  description: string | null
  difficulty: Difficulty | null
  total_questions: number
  time_limit: number | null
  created_at: string
  updated_at: string
}

export type QuizQuestionRow = {
  id: string
  quiz_id: string
  question: string
  type: QuestionType
  options: Json | null
  correct_answer: string
  explanation: string | null
  order_index: number
  created_at: string
}

export type QuizAttemptRow = {
  id: string
  user_id: string
  quiz_id: string
  answers: Json
  score: number
  total_questions: number
  time_taken: number | null
  completed_at: string | null
  created_at: string
}

export type ExamPlanRow = {
  id: string
  user_id: string
  exam_name: string
  exam_date: string | null
  study_hours_per_day: number
  current_level: ProjectLevel | null
  topics: Json | null
  plan_data: Json | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export type RevisionScheduleRow = {
  id: string
  user_id: string
  exam_plan_id: string | null
  topic: string
  scheduled_date: string
  duration_minutes: number
  is_completed: boolean
  completed_at: string | null
  notes: string | null
  created_at: string
}

export type CareerGoalRow = {
  id: string
  user_id: string
  target_role: string
  target_company: string | null
  target_timeline: number | null
  current_skills: Json | null
  description: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export type RoadmapRow = {
  id: string
  user_id: string
  career_goal_id: string | null
  title: string
  topic: string
  level: ProjectLevel | null
  roadmap_data: Json
  estimated_weeks: number | null
  progress: number
  created_at: string
  updated_at: string
}

export type SkillRow = {
  id: string
  user_id: string
  name: string
  category: string | null
  proficiency: number
  is_verified: boolean
  created_at: string
  updated_at: string
}

export type SkillGapRow = {
  id: string
  user_id: string
  career_goal_id: string | null
  analysis_data: Json
  recommendations: Json | null
  gap_score: number | null
  created_at: string
}

export type ResumeRow = {
  id: string
  user_id: string
  file_url: string | null
  file_name: string | null
  content: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export type ResumeAnalysisRow = {
  id: string
  user_id: string
  resume_id: string
  target_role: string | null
  overall_score: number | null
  sections_analysis: Json | null
  strengths: Json | null
  improvements: Json | null
  keywords_missing: Json | null
  ats_score: number | null
  recommendations: string | null
  created_at: string
}

export type InterviewSessionRow = {
  id: string
  user_id: string
  role: string
  type: InterviewType
  difficulty: Difficulty | null
  total_questions: number
  overall_score: number | null
  duration_minutes: number | null
  completed_at: string | null
  created_at: string
}

export type InterviewQuestionRow = {
  id: string
  session_id: string
  question: string
  user_answer: string | null
  ai_feedback: string | null
  score: number | null
  order_index: number
  created_at: string
}

export type ProjectRow = {
  id: string
  user_id: string
  title: string
  description: string | null
  difficulty: ProjectLevel | null
  tech_stack: Json | null
  roadmap: Json | null
  estimated_hours: number | null
  is_ai_generated: boolean
  category: string | null
  created_at: string
  updated_at: string
}

export type ProjectSubmissionRow = {
  id: string
  user_id: string
  project_id: string
  github_url: string | null
  live_url: string | null
  description: string | null
  status: 'in_progress' | 'completed' | 'abandoned'
  completed_at: string | null
  created_at: string
  updated_at: string
}

export type PortfolioRow = {
  id: string
  user_id: string
  title: string | null
  bio: string | null
  github_url: string | null
  linkedin_url: string | null
  website_url: string | null
  featured_projects: Json | null
  is_public: boolean
  slug: string | null
  created_at: string
  updated_at: string
}

export type AnalyticsRow = {
  id: string
  user_id: string
  date: string
  study_time_minutes: number
  materials_viewed: number
  quizzes_taken: number
  flashcards_reviewed: number
  ai_interactions: number
  xp_earned: number
  created_at: string
}

export type NotificationRow = {
  id: string
  user_id: string
  title: string
  message: string
  type: NotificationTypeEnum
  is_read: boolean
  action_url: string | null
  created_at: string
}

export type AchievementRow = {
  id: string
  name: string
  description: string
  icon: string
  category: string
  xp_reward: number
  condition_type: string
  condition_value: number
  created_at: string
}

export type UserAchievementRow = {
  id: string
  user_id: string
  achievement_id: string
  earned_at: string
}

export type StreakRow = {
  id: string
  user_id: string
  date: string
  activity_count: number
  created_at: string
}

export type XpLogRow = {
  id: string
  user_id: string
  amount: number
  source: string
  description: string | null
  created_at: string
}

export type AdminLogRow = {
  id: string
  admin_id: string | null
  action: string
  target_type: string | null
  target_id: string | null
  details: Json | null
  ip_address: string | null
  created_at: string
}

// ------------------------------------------------------------
/// 2. Database Structure Definition
// ------------------------------------------------------------

type NullableKeys<T> = { [K in keyof T]: null extends T[K] ? K : never }[keyof T]
type DefaultKeys = 'id' | 'created_at' | 'updated_at'

type AutoInsert<Row, ExtraOptionalKeys extends keyof Row = never> = 
  Omit<Row, NullableKeys<Row> | Extract<DefaultKeys, keyof Row> | ExtraOptionalKeys> & 
  Partial<Pick<Row, NullableKeys<Row> | Extract<DefaultKeys, keyof Row> | ExtraOptionalKeys>>

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow
        Insert: AutoInsert<ProfileRow, 'role' | 'xp' | 'level' | 'streak_count' | 'total_study_time'>
        Update: Partial<ProfileRow>
        Relationships: []
      }
      learning_materials: {
        Row: LearningMaterialRow
        Insert: AutoInsert<LearningMaterialRow, 'is_processed'>
        Update: Partial<LearningMaterialRow>
        Relationships: []
      }
      generated_notes: {
        Row: GeneratedNoteRow
        Insert: AutoInsert<GeneratedNoteRow>
        Update: Partial<GeneratedNoteRow>
        Relationships: []
      }
      flashcards: {
        Row: FlashcardRow
        Insert: AutoInsert<FlashcardRow>
        Update: Partial<FlashcardRow>
        Relationships: []
      }
      quizzes: {
        Row: QuizRow
        Insert: AutoInsert<QuizRow>
        Update: Partial<QuizRow>
        Relationships: []
      }
      quiz_questions: {
        Row: QuizQuestionRow
        Insert: AutoInsert<QuizQuestionRow>
        Update: Partial<QuizQuestionRow>
        Relationships: []
      }
      quiz_attempts: {
        Row: QuizAttemptRow
        Insert: AutoInsert<QuizAttemptRow>
        Update: Partial<QuizAttemptRow>
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          }
        ]
      }
      exam_plans: {
        Row: ExamPlanRow
        Insert: AutoInsert<ExamPlanRow, 'study_hours_per_day' | 'is_active'>
        Update: Partial<ExamPlanRow>
        Relationships: []
      }
      revision_schedules: {
        Row: RevisionScheduleRow
        Insert: AutoInsert<RevisionScheduleRow, 'is_completed'>
        Update: Partial<RevisionScheduleRow>
        Relationships: []
      }
      career_goals: {
        Row: CareerGoalRow
        Insert: AutoInsert<CareerGoalRow, 'is_active'>
        Update: Partial<CareerGoalRow>
        Relationships: []
      }
      roadmaps: {
        Row: RoadmapRow
        Insert: AutoInsert<RoadmapRow, 'progress'>
        Update: Partial<RoadmapRow>
        Relationships: []
      }
      skills: {
        Row: SkillRow
        Insert: AutoInsert<SkillRow, 'proficiency' | 'is_verified'>
        Update: Partial<SkillRow>
        Relationships: []
      }
      skill_gaps: {
        Row: SkillGapRow
        Insert: AutoInsert<SkillGapRow>
        Update: Partial<SkillGapRow>
        Relationships: []
      }
      resumes: {
        Row: ResumeRow
        Insert: AutoInsert<ResumeRow, 'is_active'>
        Update: Partial<ResumeRow>
        Relationships: []
      }
      resume_analyses: {
        Row: ResumeAnalysisRow
        Insert: AutoInsert<ResumeAnalysisRow>
        Update: Partial<ResumeAnalysisRow>
        Relationships: []
      }
      interview_sessions: {
        Row: InterviewSessionRow
        Insert: AutoInsert<InterviewSessionRow>
        Update: Partial<InterviewSessionRow>
        Relationships: []
      }
      interview_questions: {
        Row: InterviewQuestionRow
        Insert: AutoInsert<InterviewQuestionRow>
        Update: Partial<InterviewQuestionRow>
        Relationships: []
      }
      projects: {
        Row: ProjectRow
        Insert: AutoInsert<ProjectRow, 'is_ai_generated'>
        Update: Partial<ProjectRow>
        Relationships: []
      }
      project_submissions: {
        Row: ProjectSubmissionRow
        Insert: AutoInsert<ProjectSubmissionRow, 'status'>
        Update: Partial<ProjectSubmissionRow>
        Relationships: []
      }
      portfolios: {
        Row: PortfolioRow
        Insert: AutoInsert<PortfolioRow, 'is_public'>
        Update: Partial<PortfolioRow>
        Relationships: []
      }
      analytics: {
        Row: AnalyticsRow
        Insert: AutoInsert<AnalyticsRow, 'study_time_minutes' | 'materials_viewed' | 'quizzes_taken' | 'flashcards_reviewed' | 'ai_interactions' | 'xp_earned'>
        Update: Partial<AnalyticsRow>
        Relationships: []
      }
      notifications: {
        Row: NotificationRow
        Insert: AutoInsert<NotificationRow, 'is_read'>
        Update: Partial<NotificationRow>
        Relationships: []
      }
      achievements: {
        Row: AchievementRow
        Insert: AutoInsert<AchievementRow>
        Update: Partial<AchievementRow>
        Relationships: []
      }
      user_achievements: {
        Row: UserAchievementRow
        Insert: AutoInsert<UserAchievementRow>
        Update: Partial<UserAchievementRow>
        Relationships: []
      }
      streaks: {
        Row: StreakRow
        Insert: AutoInsert<StreakRow, 'activity_count'>
        Update: Partial<StreakRow>
        Relationships: []
      }
      xp_logs: {
        Row: XpLogRow
        Insert: AutoInsert<XpLogRow>
        Update: Partial<XpLogRow>
        Relationships: []
      }
      admin_logs: {
        Row: AdminLogRow
        Insert: AutoInsert<AdminLogRow>
        Update: Partial<AdminLogRow>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      award_xp: {
        Args: { p_user_id: string; p_amount: number; p_source: string; p_description?: string }
        Returns: void
      }
      update_streak: {
        Args: { p_user_id: string }
        Returns: void
      }
      record_study_session: {
        Args: { p_user_id: string; p_minutes: number; p_activity_type: string }
        Returns: void
      }
    }
    Enums: Record<string, never>
  }
}

// ------------------------------------------------------------
// 3. Convenience Export Row Types
// ------------------------------------------------------------

export type Profile = ProfileRow
export type LearningMaterial = LearningMaterialRow
export type GeneratedNote = GeneratedNoteRow
export type Flashcard = FlashcardRow
export type Quiz = QuizRow
export type QuizQuestion = QuizQuestionRow
export type QuizAttempt = QuizAttemptRow
export type ExamPlan = ExamPlanRow
export type RevisionSchedule = RevisionScheduleRow
export type CareerGoal = CareerGoalRow
export type Roadmap = RoadmapRow
export type Skill = SkillRow
export type SkillGap = SkillGapRow
export type Resume = ResumeRow
export type ResumeAnalysis = ResumeAnalysisRow
export type InterviewSession = InterviewSessionRow
export type InterviewQuestion = InterviewQuestionRow
export type Project = ProjectRow
export type ProjectSubmission = ProjectSubmissionRow
export type Portfolio = PortfolioRow
export type AnalyticsRecord = AnalyticsRow
export type Notification = NotificationRow
export type Achievement = AchievementRow
export type Streak = StreakRow
export type XpLog = XpLogRow
export type AdminLog = AdminLogRow
