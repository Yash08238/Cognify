import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { QuizClient } from '@/features/quiz/quiz-client'

export const metadata: Metadata = { title: 'Quiz Center' }

export default async function QuizPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: quizzes }, { data: materials }] = await Promise.all([
    supabase
      .from('quizzes')
      .select('*, quiz_attempts(score, total_questions, created_at)')
      .eq('user_id', user!.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('learning_materials')
      .select('id, title, type')
      .eq('user_id', user!.id)
      .order('created_at', { ascending: false }),
  ])

  return <QuizClient quizzes={quizzes || []} materials={materials || []} />
}
