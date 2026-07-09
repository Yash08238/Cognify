import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { InterviewClient } from '@/features/interview/interview-client'
export const metadata: Metadata = { title: 'Interview Simulator' }
export default async function InterviewPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: sessions } = await supabase
    .from('interview_sessions')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })
    .limit(10)
  return <InterviewClient sessions={sessions || []} />
}
