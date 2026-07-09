import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAIProvider, checkRateLimit } from '@/lib/ai/ai.service'
import { examPlanSchema } from '@/lib/validations/schemas'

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
    const parsed = examPlanSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { examName, examDate, currentLevel, hoursPerDay } = parsed.data
    const ai = getAIProvider()
    const plan = await ai.generateExamPlan(examName, examDate, currentLevel, hoursPerDay)

    const { data: saved } = await supabase
      .from('exam_plans')
      .insert({
        user_id: user.id,
        exam_name: examName,
        exam_date: examDate,
        study_hours_per_day: hoursPerDay,
        current_level: currentLevel,
        plan_data: plan as unknown as import('@/types/database.types').Json,
        is_active: true,
      })
      .select()
      .single()

    return NextResponse.json({ plan, savedId: saved?.id })
  } catch (error) {
    console.error('Exam plan API error:', error)
    return NextResponse.json({ error: 'Failed to generate exam plan' }, { status: 500 })
  }
}
