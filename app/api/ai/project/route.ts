import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAIProvider, checkRateLimit } from '@/lib/ai/ai.service'
import { projectGenerationSchema } from '@/lib/validations/schemas'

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
    const parsed = projectGenerationSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { skills, level, category } = parsed.data
    const ai = getAIProvider()
    const project = await ai.generateProjectIdea(skills, level, category)

    const { data: saved } = await supabase
      .from('projects')
      .insert({
        user_id: user.id,
        title: project.title,
        description: project.description,
        difficulty: project.difficulty,
        tech_stack: project.techStack as unknown as import('@/types/database.types').Json,
        roadmap: project.roadmap as unknown as import('@/types/database.types').Json,
        estimated_hours: project.estimatedHours,
        is_ai_generated: true,
        category: project.category,
      })
      .select()
      .single()

    try {
      await supabase.rpc('award_xp', {
        p_user_id: user.id,
        p_amount: 20,
        p_source: 'generate_project',
        p_description: `Generated project: ${project.title}`,
      })
    } catch (err) {
      console.error('RPC award_xp error:', err)
    }

    return NextResponse.json({ project, savedId: saved?.id })
  } catch (error) {
    console.error('Project API error:', error)
    return NextResponse.json({ error: 'Failed to generate project' }, { status: 500 })
  }
}
