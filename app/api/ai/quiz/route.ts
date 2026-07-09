import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAIProvider, checkRateLimit } from '@/lib/ai/ai.service'
import { quizGenerationSchema } from '@/lib/validations/schemas'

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
    const parsed = quizGenerationSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { materialId, topic, questionCount, difficulty, types } = parsed.data
    let sourceContent = ''

    if (materialId) {
      const { data: material } = await supabase
        .from('learning_materials')
        .select('content, title')
        .eq('id', materialId)
        .eq('user_id', user.id)
        .single()

      if (material?.content) sourceContent = material.content
    } else if (topic) {
      sourceContent = `Generate quiz questions about: ${topic}`
    }

    if (!sourceContent) {
      return NextResponse.json({ error: 'No content source provided' }, { status: 400 })
    }

    const ai = getAIProvider()
    const quiz = await ai.generateQuiz(sourceContent, {
      questionCount: questionCount ?? 10,
      difficulty: difficulty ?? 'medium',
      types: types ?? ['mcq'],
      topic,
    })

    // Save quiz to DB
    const { data: savedQuiz, error: quizError } = await supabase
      .from('quizzes')
      .insert({
        user_id: user.id,
        material_id: materialId || null,
        title: quiz.title,
        topic: topic || null,
        difficulty: difficulty ?? 'medium',
        total_questions: quiz.questions.length,
      })
      .select()
      .single()

    if (quizError) {
      console.error('Error saving quiz:', quizError)
      return NextResponse.json({ error: 'Failed to save quiz' }, { status: 500 })
    }

    // Save questions
    if (savedQuiz && quiz.questions.length > 0) {
      const questionsToInsert = quiz.questions.map((q, i) => ({
        quiz_id: savedQuiz.id,
        question: q.question,
        type: q.type,
        options: q.options ? q.options as unknown as import('@/types/database.types').Json : null,
        correct_answer: q.correctAnswer,
        explanation: q.explanation,
        order_index: i,
      }))

      await supabase.from('quiz_questions').insert(questionsToInsert)
    }

    await supabase.rpc('award_xp', {
      p_user_id: user.id,
      p_amount: 15,
      p_source: 'generate_quiz',
      p_description: `Generated quiz: ${quiz.title}`,
    })

    return NextResponse.json({ quiz, quizId: savedQuiz?.id })
  } catch (error) {
    console.error('Quiz API error:', error)
    return NextResponse.json({ error: 'Failed to generate quiz' }, { status: 500 })
  }
}
