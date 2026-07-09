import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { ProjectLabClient } from '@/features/projects/project-lab-client'
export const metadata: Metadata = { title: 'Project Lab' }
export default async function ProjectsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: projects } = await supabase
    .from('projects')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })
  return <ProjectLabClient projects={projects || []} />
}
