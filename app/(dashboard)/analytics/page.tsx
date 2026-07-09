import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { AnalyticsClient } from '@/features/analytics/analytics-client'
export const metadata: Metadata = { title: 'Analytics' }
export default async function AnalyticsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const [{ data: analytics }, { data: quizAttempts }, { data: xpLogs }] = await Promise.all([
    supabase.from('analytics').select('*').eq('user_id', user!.id).order('date', { ascending: false }).limit(30),
    supabase.from('quiz_attempts').select('*, quizzes(title, topic)').eq('user_id', user!.id).order('created_at', { ascending: false }).limit(20),
    supabase.from('xp_logs').select('*').eq('user_id', user!.id).order('created_at', { ascending: false }).limit(30),
  ])
  return <AnalyticsClient analytics={analytics || []} quizAttempts={quizAttempts || []} xpLogs={xpLogs || []} />
}
