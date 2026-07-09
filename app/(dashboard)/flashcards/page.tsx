import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { FlashcardsClient } from '@/features/flashcards/flashcards-client'

export const metadata: Metadata = { title: 'Flashcards' }

export default async function FlashcardsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: decks } = await supabase
    .from('flashcards')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })

  const { data: materials } = await supabase
    .from('learning_materials')
    .select('id, title, type')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })

  return <FlashcardsClient decks={decks || []} materials={materials || []} />
}
