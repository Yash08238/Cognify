import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { DashboardClient } from '@/features/dashboard/dashboard-client'

export const metadata: Metadata = {
  title: 'Dashboard',
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Fetch all dashboard data server-side
  const [
    { data: profile },
    { data: analytics },
    { data: recentMaterials },
    { data: recentQuizzes },
    { data: notifications },
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase
      .from('analytics')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(30),
    supabase
      .from('learning_materials')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('quiz_attempts')
      .select('*, quizzes(title, topic)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_read', false)
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  return (
    <DashboardClient
      profile={profile}
      analytics={analytics || []}
      recentMaterials={recentMaterials || []}
      recentQuizzes={recentQuizzes || []}
      notifications={notifications || []}
    />
  )
}
