import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { LearningHubClient } from '@/features/learning/learning-hub-client'

export const metadata: Metadata = { title: 'Learning Hub' }

export default async function LearningPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: materials } = await supabase
    .from('learning_materials')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })

  const { data: notes } = await supabase
    .from('generated_notes')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })
    .limit(10)

  return <LearningHubClient materials={materials || []} notes={notes || []} />
}
