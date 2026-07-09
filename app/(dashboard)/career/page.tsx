import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { CareerCoachClient } from '@/features/career/career-coach-client'

export const metadata: Metadata = { title: 'Career Coach' }

export default async function CareerPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: goals }, { data: skills }, { data: resumes }] = await Promise.all([
    supabase.from('career_goals').select('*').eq('user_id', user!.id).order('created_at', { ascending: false }),
    supabase.from('skills').select('*').eq('user_id', user!.id).order('proficiency', { ascending: false }),
    supabase.from('resumes').select('id, file_name, created_at').eq('user_id', user!.id).order('created_at', { ascending: false }),
  ])

  return <CareerCoachClient goals={goals || []} skills={skills || []} resumes={resumes || []} />
}
