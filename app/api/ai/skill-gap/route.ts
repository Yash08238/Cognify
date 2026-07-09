import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAIProvider, checkRateLimit } from '@/lib/ai/ai.service'
import { z } from 'zod'

const skillGapSchema = z.object({
  currentSkills: z.array(z.object({
    name: z.string(),
    level: z.number().min(0).max(100),
  })),
  targetRole: z.string().min(2),
  careerGoalId: z.string().uuid().optional(),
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
    const parsed = skillGapSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { currentSkills, targetRole, careerGoalId } = parsed.data
    const ai = getAIProvider()
    const analysis = await ai.analyzeSkillGap(currentSkills, targetRole)

    const { data: saved } = await supabase
      .from('skill_gaps')
      .insert({
        user_id: user.id,
        career_goal_id: careerGoalId || null,
        analysis_data: analysis as unknown as import('@/types/database.types').Json,
        recommendations: analysis.recommendations as unknown as import('@/types/database.types').Json,
        gap_score: analysis.currentSkillsScore,
      })
      .select()
      .single()

    return NextResponse.json({ analysis, savedId: saved?.id })
  } catch (error) {
    console.error('Skill gap API error:', error)
    return NextResponse.json({ error: 'Failed to analyze skill gap' }, { status: 500 })
  }
}
