import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { ExamCoachClient } from '@/features/exam/exam-coach-client'

export const metadata: Metadata = { title: 'Exam Coach' }

export default async function ExamPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: examPlans } = await supabase
    .from('exam_plans')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })

  return <ExamCoachClient examPlans={examPlans || []} />
}
