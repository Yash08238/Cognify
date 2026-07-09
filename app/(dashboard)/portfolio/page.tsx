import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { PortfolioClient } from '@/features/portfolio/portfolio-client'
export const metadata: Metadata = { title: 'Portfolio Builder' }
export default async function PortfolioPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const [{ data: projects }, { data: profile }, { data: portfolio }] = await Promise.all([
    supabase.from('projects').select('*').eq('user_id', user!.id).order('created_at', { ascending: false }),
    supabase.from('profiles').select('*').eq('id', user!.id).single(),
    supabase.from('portfolios').select('*').eq('user_id', user!.id).maybeSingle(),
  ])
  const combinedProfile = profile ? {
    ...profile,
    github_url: portfolio?.github_url || null,
    linkedin_url: portfolio?.linkedin_url || null,
    website_url: portfolio?.website_url || null,
  } : null
  return <PortfolioClient projects={projects || []} profile={combinedProfile} />
}
