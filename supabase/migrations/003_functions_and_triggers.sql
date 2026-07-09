-- ============================================================
-- COGNIFY - Database Functions & Triggers
-- Migration 003: Functions and Triggers
-- ============================================================

-- ============================================================
-- FUNCTION: Handle new user registration
-- Creates a profile when a new auth user signs up
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url',
    'student'
  );

  -- Create initial portfolio record
  INSERT INTO public.portfolios (user_id, is_public)
  VALUES (NEW.id, FALSE);

  RETURN NEW;
END;
$$;

-- Trigger: on auth.users insert
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- FUNCTION: Award XP to user
-- ============================================================
CREATE OR REPLACE FUNCTION public.award_xp(
  p_user_id UUID,
  p_amount INTEGER,
  p_source TEXT,
  p_description TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  -- Log the XP transaction
  INSERT INTO public.xp_logs (user_id, amount, source, description)
  VALUES (p_user_id, p_amount, p_source, p_description);

  -- Update total XP on profile
  UPDATE public.profiles
  SET
    xp = xp + p_amount,
    level = FLOOR(SQRT((xp + p_amount) / 100)) + 1,
    updated_at = NOW()
  WHERE id = p_user_id;

  -- Update today's analytics
  INSERT INTO public.analytics (user_id, date, xp_earned)
  VALUES (p_user_id, CURRENT_DATE, p_amount)
  ON CONFLICT (user_id, date)
  DO UPDATE SET xp_earned = analytics.xp_earned + p_amount;
END;
$$;

-- ============================================================
-- FUNCTION: Update daily streak
-- ============================================================
CREATE OR REPLACE FUNCTION public.update_streak(p_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_last_date DATE;
  v_current_streak INTEGER;
BEGIN
  -- Get current streak info
  SELECT streak_last_date, streak_count
  INTO v_last_date, v_current_streak
  FROM public.profiles
  WHERE id = p_user_id;

  -- Check if already active today
  IF v_last_date = CURRENT_DATE THEN
    RETURN;
  END IF;

  -- Insert or update today's streak record
  INSERT INTO public.streaks (user_id, date, activity_count)
  VALUES (p_user_id, CURRENT_DATE, 1)
  ON CONFLICT (user_id, date)
  DO UPDATE SET activity_count = streaks.activity_count + 1;

  -- Update streak count
  IF v_last_date = CURRENT_DATE - INTERVAL '1 day' THEN
    -- Consecutive day
    UPDATE public.profiles
    SET
      streak_count = streak_count + 1,
      streak_last_date = CURRENT_DATE,
      updated_at = NOW()
    WHERE id = p_user_id;
  ELSE
    -- Streak broken or first activity
    UPDATE public.profiles
    SET
      streak_count = 1,
      streak_last_date = CURRENT_DATE,
      updated_at = NOW()
    WHERE id = p_user_id;
  END IF;
END;
$$;

-- ============================================================
-- FUNCTION: Record study session analytics
-- ============================================================
CREATE OR REPLACE FUNCTION public.record_study_session(
  p_user_id UUID,
  p_minutes INTEGER,
  p_activity_type TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  -- Update analytics
  INSERT INTO public.analytics (user_id, date, study_time_minutes, ai_interactions)
  VALUES (
    p_user_id,
    CURRENT_DATE,
    CASE WHEN p_activity_type = 'study' THEN p_minutes ELSE 0 END,
    CASE WHEN p_activity_type = 'ai' THEN 1 ELSE 0 END
  )
  ON CONFLICT (user_id, date)
  DO UPDATE SET
    study_time_minutes = analytics.study_time_minutes + CASE WHEN p_activity_type = 'study' THEN p_minutes ELSE 0 END,
    ai_interactions = analytics.ai_interactions + CASE WHEN p_activity_type = 'ai' THEN 1 ELSE 0 END;

  -- Update total study time on profile
  UPDATE public.profiles
  SET
    total_study_time = total_study_time + p_minutes,
    updated_at = NOW()
  WHERE id = p_user_id;

  -- Update streak
  PERFORM public.update_streak(p_user_id);
END;
$$;

-- ============================================================
-- FUNCTION: Updated_at auto-update trigger
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Apply updated_at triggers to all relevant tables
CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.learning_materials
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.generated_notes
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.flashcards
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.quizzes
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.exam_plans
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.career_goals
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.roadmaps
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.skills
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.resumes
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.project_submissions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.portfolios
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- SEED: Default achievements
-- ============================================================
INSERT INTO public.achievements (name, description, icon, category, xp_reward, condition_type, condition_value)
VALUES
  ('First Steps', 'Upload your first learning material', '📚', 'learning', 50, 'materials_count', 1),
  ('Knowledge Seeker', 'Upload 10 learning materials', '🔍', 'learning', 200, 'materials_count', 10),
  ('Quiz Master', 'Complete your first quiz', '✅', 'quiz', 50, 'quiz_count', 1),
  ('Quiz Champion', 'Score 100% on a quiz', '🏆', 'quiz', 300, 'perfect_quiz', 1),
  ('Flash Learner', 'Review 50 flashcards', '⚡', 'flashcards', 100, 'flashcards_reviewed', 50),
  ('Streak Starter', 'Maintain a 3-day streak', '🔥', 'streak', 100, 'streak', 3),
  ('Streak Warrior', 'Maintain a 7-day streak', '🔥', 'streak', 250, 'streak', 7),
  ('Streak Legend', 'Maintain a 30-day streak', '🔥', 'streak', 1000, 'streak', 30),
  ('XP Hunter', 'Earn 1000 XP', '⭐', 'xp', 0, 'xp', 1000),
  ('Career Ready', 'Complete a resume analysis', '💼', 'career', 150, 'resume_analysis', 1),
  ('Interview Pro', 'Complete 5 mock interviews', '🎤', 'interview', 300, 'interview_count', 5),
  ('Project Builder', 'Complete your first project', '🛠️', 'project', 200, 'project_count', 1)
ON CONFLICT (name) DO NOTHING;
