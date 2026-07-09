import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { AdminDashboardClient } from '@/features/admin/admin-dashboard-client'
import type { Profile, LearningMaterial } from '@/types/database.types'

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  description: 'Cognify internal platform settings and users administration.',
}

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  // Fetch all user profiles sorted by XP
  const { data: users } = await supabase
    .from('profiles')
    .select('*')
    .order('xp', { ascending: false })

  // Fetch all learning materials
  const { data: materials } = await supabase
    .from('learning_materials')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <AdminDashboardClient 
      users={(users || []) as Profile[]} 
      materials={(materials || []) as LearningMaterial[]} 
    />
  )
}
