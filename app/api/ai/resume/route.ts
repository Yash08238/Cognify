import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAIProvider, checkRateLimit } from '@/lib/ai/ai.service'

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

    const formData = await request.formData()
    const targetRole = formData.get('targetRole') as string | null
    const resumeText = formData.get('resumeText') as string | null
    const resumeId = formData.get('resumeId') as string | null

    let content = resumeText

    // Fetch from existing resume if resumeId provided
    if (resumeId && !content) {
      const { data: resume } = await supabase
        .from('resumes')
        .select('content')
        .eq('id', resumeId)
        .eq('user_id', user.id)
        .single()
      content = resume?.content || null
    }

    if (!content) {
      return NextResponse.json({ error: 'No resume content provided' }, { status: 400 })
    }

    const ai = getAIProvider()
    const analysis = await ai.analyzeResume(content, targetRole || undefined)

    // Save analysis
    if (resumeId) {
      await supabase
        .from('resume_analyses')
        .insert({
          user_id: user.id,
          resume_id: resumeId,
          target_role: targetRole || null,
          overall_score: analysis.overallScore,
          sections_analysis: analysis.sections as unknown as import('@/types/database.types').Json,
          strengths: analysis.strengths as unknown as import('@/types/database.types').Json,
          improvements: analysis.improvements as unknown as import('@/types/database.types').Json,
          keywords_missing: analysis.missingKeywords as unknown as import('@/types/database.types').Json,
          ats_score: analysis.atsScore,
          recommendations: analysis.recommendations,
        })
    }

    try {
      await supabase.rpc('award_xp', {
        p_user_id: user.id,
        p_amount: 25,
        p_source: 'resume_analysis',
        p_description: 'Analyzed resume',
      })
    } catch (err) {
      console.error('RPC award_xp error:', err)
    }

    return NextResponse.json({ analysis })
  } catch (error) {
    console.error('Resume API error:', error)
    return NextResponse.json({ error: 'Failed to analyze resume' }, { status: 500 })
  }
}
