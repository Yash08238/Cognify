import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAIProvider, checkRateLimit } from '@/lib/ai/ai.service'
import { z } from 'zod'
import type { Message } from '@/lib/ai/provider.interface'

const chatSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string(),
  })).min(1),
  context: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!checkRateLimit(user.id, 30)) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
    }

    const body = await request.json()
    const parsed = chatSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const ai = getAIProvider()
    const response = await ai.chat(parsed.data.messages as Message[], parsed.data.context)

    // Track AI interaction
    await supabase.rpc('record_study_session', {
      p_user_id: user.id,
      p_minutes: 0,
      p_activity_type: 'ai',
    })

    await supabase.rpc('award_xp', {
      p_user_id: user.id,
      p_amount: 5,
      p_source: 'ai_chat',
      p_description: 'AI tutor interaction',
    })

    return NextResponse.json({ response })
  } catch (error) {
    console.error('Tutor API error:', error)
    return NextResponse.json({ error: 'Failed to get AI response' }, { status: 500 })
  }
}
