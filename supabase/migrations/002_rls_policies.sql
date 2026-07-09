-- ============================================================
-- COGNIFY - Row Level Security Policies
-- Migration 002: RLS Policies
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generated_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revision_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roadmaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_gaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resume_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.xp_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- PROFILES POLICIES
-- ============================================================
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Admins can update all profiles"
  ON public.profiles FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- ============================================================
-- LEARNING MATERIALS POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own materials"
  ON public.learning_materials FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all materials"
  ON public.learning_materials FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- ============================================================
-- GENERATED NOTES POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own notes"
  ON public.generated_notes FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- FLASHCARDS POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own flashcards"
  ON public.flashcards FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- QUIZZES POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own quizzes"
  ON public.quizzes FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- QUIZ QUESTIONS POLICIES
-- ============================================================
CREATE POLICY "Users can access questions for their quizzes"
  ON public.quiz_questions FOR ALL
  USING (EXISTS (SELECT 1 FROM public.quizzes WHERE id = quiz_id AND user_id = auth.uid()));

-- ============================================================
-- QUIZ ATTEMPTS POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own quiz attempts"
  ON public.quiz_attempts FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- EXAM PLANS POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own exam plans"
  ON public.exam_plans FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- REVISION SCHEDULES POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own revision schedules"
  ON public.revision_schedules FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- CAREER GOALS POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own career goals"
  ON public.career_goals FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- ROADMAPS POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own roadmaps"
  ON public.roadmaps FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- SKILLS POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own skills"
  ON public.skills FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- SKILL GAPS POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own skill gaps"
  ON public.skill_gaps FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- RESUMES POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own resumes"
  ON public.resumes FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- RESUME ANALYSES POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own resume analyses"
  ON public.resume_analyses FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- INTERVIEW SESSIONS POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own interview sessions"
  ON public.interview_sessions FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- INTERVIEW QUESTIONS POLICIES
-- ============================================================
CREATE POLICY "Users can access questions for their sessions"
  ON public.interview_questions FOR ALL
  USING (EXISTS (SELECT 1 FROM public.interview_sessions WHERE id = session_id AND user_id = auth.uid()));

-- ============================================================
-- PROJECTS POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own projects"
  ON public.projects FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- PROJECT SUBMISSIONS POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own project submissions"
  ON public.project_submissions FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- PORTFOLIOS POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own portfolio"
  ON public.portfolios FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view public portfolios"
  ON public.portfolios FOR SELECT
  USING (is_public = TRUE);

-- ============================================================
-- ANALYTICS POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own analytics"
  ON public.analytics FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all analytics"
  ON public.analytics FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- ============================================================
-- NOTIFICATIONS POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own notifications"
  ON public.notifications FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- ACHIEVEMENTS POLICIES
-- ============================================================
CREATE POLICY "Anyone can view achievements"
  ON public.achievements FOR SELECT
  USING (TRUE);

CREATE POLICY "Only admins can manage achievements"
  ON public.achievements FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- ============================================================
-- USER ACHIEVEMENTS POLICIES
-- ============================================================
CREATE POLICY "Users can view their own achievements"
  ON public.user_achievements FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert achievements"
  ON public.user_achievements FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- STREAKS POLICIES
-- ============================================================
CREATE POLICY "Users can manage their own streaks"
  ON public.streaks FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- XP LOGS POLICIES
-- ============================================================
CREATE POLICY "Users can view their own XP logs"
  ON public.xp_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert XP logs"
  ON public.xp_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- ADMIN LOGS POLICIES
-- ============================================================
CREATE POLICY "Admins can view admin logs"
  ON public.admin_logs FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Admins can insert admin logs"
  ON public.admin_logs FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
