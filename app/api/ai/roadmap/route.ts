import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAIProvider, checkRateLimit } from '@/lib/ai/ai.service'
import { z } from 'zod'

const roadmapSchema = z.object({
  topic: z.string().min(2),
  level: z.enum(['beginner', 'intermediate', 'advanced']),
  goal: z.string().optional(),
})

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
    const parsed = roadmapSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { topic, level, goal } = parsed.data
    const ai = getAIProvider()
    const roadmap = await ai.generateRoadmap(topic, level, goal)

    // Save roadmap
    const { data: saved } = await supabase
      .from('roadmaps')
      .insert({
        user_id: user.id,
        title: roadmap.title,
        topic,
        level,
        roadmap_data: roadmap as unknown as import('@/types/database.types').Json,
        estimated_weeks: roadmap.estimatedWeeks,
        progress: 0,
      })
      .select()
      .single()

    try {
      await supabase.rpc('award_xp', {
        p_user_id: user.id,
        p_amount: 20,
        p_source: 'generate_roadmap',
        p_description: `Generated roadmap: ${topic}`,
      })
    } catch (err) {
      console.error('RPC award_xp error:', err)
    }

    return NextResponse.json({ roadmap, savedId: saved?.id })
  } catch (error) {
    console.error('Roadmap API error:', error)
    return NextResponse.json({ error: 'Failed to generate roadmap' }, { status: 500 })
  }
}
