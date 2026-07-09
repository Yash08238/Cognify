import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAIProvider, checkRateLimit } from '@/lib/ai/ai.service'
import { notesGenerationSchema } from '@/lib/validations/schemas'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!checkRateLimit(user.id)) {
      return NextResponse.json({ error: 'Rate limit exceeded. Please wait a moment.' }, { status: 429 })
    }

    const body = await request.json()
    const parsed = notesGenerationSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { materialId, content, style, topic } = parsed.data
    let sourceContent = content

    // Fetch content from material if materialId provided
    if (materialId && !content) {
      const { data: material } = await supabase
        .from('learning_materials')
        .select('content, title')
        .eq('id', materialId)
        .eq('user_id', user.id)
        .single()

      if (!material?.content) {
        return NextResponse.json({ error: 'Material not found or has no content' }, { status: 404 })
      }
      sourceContent = material.content
    }

    if (!sourceContent) {
      return NextResponse.json({ error: 'No content provided' }, { status: 400 })
    }

    const ai = getAIProvider()
    const notes = await ai.generateNotes(sourceContent, { style: style ?? 'detailed', topic })

    // Save to database
    const { data: savedNotes, error: saveError } = await supabase
      .from('generated_notes')
      .insert({
        user_id: user.id,
        material_id: materialId || null,
        title: topic ? `Notes: ${topic}` : 'Generated Notes',
        summary: notes.summary,
        key_concepts: notes.keyConcepts as unknown as import('@/types/database.types').Json,
        important_points: notes.importantPoints as unknown as import('@/types/database.types').Json,
        formula_sheet: notes.formulaSheet || null,
        cheat_sheet: notes.cheatSheet || null,
        full_notes: notes.fullNotes || null,
        topic: topic || null,
      })
      .select()
      .single()

    if (saveError) {
      console.error('Error saving notes:', saveError)
    }

    // Award XP
    await supabase.rpc('award_xp', {
      p_user_id: user.id,
      p_amount: 15,
      p_source: 'generate_notes',
      p_description: 'Generated AI notes',
    })

    return NextResponse.json({ notes, savedId: savedNotes?.id })
  } catch (error) {
    console.error('Notes API error:', error)
    return NextResponse.json({ error: 'Failed to generate notes' }, { status: 500 })
  }
}
