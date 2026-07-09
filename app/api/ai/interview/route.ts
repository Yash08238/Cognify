import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAIProvider, checkRateLimit } from '@/lib/ai/ai.service'
import { interviewSessionSchema } from '@/lib/validations/schemas'
import { z } from 'zod'

const evaluateSchema = z.object({
  sessionId: z.string().uuid(),
  questionId: z.string().uuid(),
  question: z.string(),
  answer: z.string(),
  role: z.string(),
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

    // Handle two actions: generate questions OR evaluate answer
    if (body.action === 'evaluate') {
      const parsed = evaluateSchema.safeParse(body)
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
      }

      const ai = getAIProvider()
      const feedback = await ai.evaluateInterviewAnswer(
        parsed.data.question,
        parsed.data.answer,
        parsed.data.role
      )

      // Update question with feedback
      await supabase
        .from('interview_questions')
        .update({
          user_answer: parsed.data.answer,
          ai_feedback: feedback.detailedFeedback,
          score: feedback.score,
        })
        .eq('id', parsed.data.questionId)

      return NextResponse.json({ feedback })
    }

    // Default: generate session questions
    const parsed = interviewSessionSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { role, type, difficulty, questionCount } = parsed.data
    const ai = getAIProvider()
    const questions = await ai.generateInterviewQuestions(
      role,
      type,
      difficulty,
      questionCount ?? 10
    )

    // Create session
    const { data: session, error: sessionError } = await supabase
      .from('interview_sessions')
      .insert({
        user_id: user.id,
        role,
        type,
        difficulty,
        total_questions: questions.length,
      })
      .select()
      .single()

    if (sessionError || !session) {
      return NextResponse.json({ error: 'Failed to create session' }, { status: 500 })
    }

    // Save questions
    const questionsToInsert = questions.map((q, i) => ({
      session_id: session.id,
      question: q.question,
      order_index: i,
    }))
    await supabase.from('interview_questions').insert(questionsToInsert)

    return NextResponse.json({ session, questions })
  } catch (error) {
    console.error('Interview API error:', error)
    return NextResponse.json({ error: 'Failed to process interview request' }, { status: 500 })
  }
}
