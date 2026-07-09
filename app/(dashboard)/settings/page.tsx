import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { SettingsClient } from '@/features/settings/settings-client'
import type { Profile } from '@/types/database.types'

export const metadata: Metadata = {
  title: 'Settings',
  description: 'Manage your profile and platform settings.',
}

export default async function SettingsPage() {
  const supabase = await createClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) {
    redirect('/login')
  }

  return <SettingsClient profile={profile as Profile} />
}
