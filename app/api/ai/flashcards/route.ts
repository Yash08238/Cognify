import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAIProvider, checkRateLimit } from '@/lib/ai/ai.service'
import { flashcardGenerationSchema } from '@/lib/validations/schemas'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!checkRateLimit(user.id)) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
    }

    const body = await request.json()
    const parsed = flashcardGenerationSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { materialId, topic, count } = parsed.data
    let sourceContent = ''
    let materialTitle = topic || 'Flashcard Deck'

    if (materialId) {
      const { data: material } = await supabase
        .from('learning_materials')
        .select('content, title')
        .eq('id', materialId)
        .eq('user_id', user.id)
        .single()

      if (material?.content) {
        sourceContent = material.content
        materialTitle = material.title
      }
    } else if (topic) {
      sourceContent = `Generate flashcards about: ${topic}`
    }

    if (!sourceContent) {
      return NextResponse.json({ error: 'No content source provided' }, { status: 400 })
    }

    const ai = getAIProvider()
    const cards = await ai.generateFlashcards(sourceContent, count ?? 20, topic)

    // Save flashcard deck
    const { data: saved, error: saveError } = await supabase
      .from('flashcards')
      .insert({
        user_id: user.id,
        material_id: materialId || null,
        deck_name: materialTitle,
        topic: topic || null,
        cards: cards as unknown as import('@/types/database.types').Json,
        total_cards: cards.length,
        known_count: 0,
        unknown_count: 0,
      })
      .select()
      .single()

    if (saveError) console.error('Error saving flashcards:', saveError)

    await supabase.rpc('award_xp', {
      p_user_id: user.id,
      p_amount: 15,
      p_source: 'generate_flashcards',
      p_description: `Generated ${cards.length} flashcards`,
    })

    return NextResponse.json({ cards, deckId: saved?.id, deckName: materialTitle })
  } catch (error) {
    console.error('Flashcards API error:', error)
    return NextResponse.json({ error: 'Failed to generate flashcards' }, { status: 500 })
  }
}
