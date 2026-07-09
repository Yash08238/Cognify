'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { cn, getScoreColor } from '@/lib/utils'
import {
  Brain, Loader2, CheckCircle, XCircle, Clock, Trophy,
  ChevronLeft, ChevronRight, RotateCcw, Zap, Play
} from 'lucide-react'

interface Question {
  id?: string
  question: string
  type: 'mcq' | 'true_false' | 'fill_blank' | 'subjective'
  options?: string[]
  correctAnswer: string
  explanation: string
  userAnswer?: string
  isCorrect?: boolean
}

interface Quiz {
  title: string
  questions: Question[]
}

interface QuizClientProps {
  quizzes: Array<{
    id: string
    title: string
    topic: string | null
    difficulty: string | null
    total_questions: number
    created_at: string
    quiz_attempts: Array<{ score: number; total_questions: number; created_at: string }> | null
  }>
  materials: Array<{ id: string; title: string; type: string }>
}

type QuizMode = 'list' | 'generating' | 'taking' | 'results'

export function QuizClient({ quizzes: initialQuizzes, materials }: QuizClientProps) {
  const [mode, setMode] = useState<QuizMode>('list')
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [quizId, setQuizId] = useState<string | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [results, setResults] = useState<{ score: number; questions: Question[] } | null>(null)
  const [showExplanation, setShowExplanation] = useState<Record<number, boolean>>({})

  // Generator form
  const [topic, setTopic] = useState('')
  const [selectedMaterial, setSelectedMaterial] = useState('')
  const [difficulty, setDifficulty] = useState('medium')
  const [questionCount, setQuestionCount] = useState('10')
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['mcq'])

  const toggleType = (type: string) => {
    setSelectedTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type])
  }

  const generateQuiz = async () => {
    if (!topic && !selectedMaterial) {
      toast.error('Enter a topic or select a material')
      return
    }
    if (selectedTypes.length === 0) {
      toast.error('Select at least one question type')
      return
    }

    setMode('generating')
    try {
      const res = await fetch('/api/ai/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic || undefined,
          materialId: selectedMaterial || undefined,
          difficulty,
          questionCount: parseInt(questionCount),
          types: selectedTypes,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      setQuiz(data.quiz)
      setQuizId(data.quizId)
      setCurrentIndex(0)
      setAnswers({})
      setResults(null)
      setMode('taking')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to generate quiz')
      setMode('list')
    }
  }

  const submitQuiz = async () => {
    if (!quiz) return
    setIsSubmitting(true)
    try {
      const questions = quiz.questions.map((q, i) => ({
        ...q,
        userAnswer: answers[i] || '',
        isCorrect: (answers[i] || '').trim().toLowerCase() === q.correctAnswer.trim().toLowerCase(),
      }))

      const score = questions.filter(q => q.isCorrect).length
      setResults({ score, questions })

      // Save attempt to DB
      if (quizId) {
        await fetch('/api/ai/quiz', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            quizId,
            answers: questions.map((q, i) => ({ questionIndex: i, answer: answers[i] || '', isCorrect: q.isCorrect })),
            score,
            totalQuestions: questions.length,
          }),
        }).catch(console.error)
      }

      setMode('results')
    } finally {
      setIsSubmitting(false)
    }
  }

  const currentQ = quiz?.questions[currentIndex]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Quiz Center</h2>
          <p className="text-sm text-muted-foreground">Test your knowledge with AI-generated quizzes</p>
        </div>
      </div>

      {mode === 'list' && (
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Generator */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Brain className="h-4 w-4 text-primary" />
                Create Quiz
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-xs">Topic</Label>
                <Input placeholder="e.g., Newton's Laws, SQL joins..." value={topic} onChange={e => setTopic(e.target.value)} className="mt-1 h-8 text-sm" />
              </div>
              <div>
                <Label className="text-xs">Or use a material</Label>
                <Select value={selectedMaterial} onValueChange={setSelectedMaterial}>
                  <SelectTrigger className="mt-1 h-8 text-sm"><SelectValue placeholder="Select..." /></SelectTrigger>
                  <SelectContent>{materials.map(m => <SelectItem key={m.id} value={m.id}>{m.title}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs">Difficulty</Label>
                  <Select value={difficulty} onValueChange={setDifficulty}>
                    <SelectTrigger className="mt-1 h-8 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs">Questions</Label>
                  <Select value={questionCount} onValueChange={setQuestionCount}>
                    <SelectTrigger className="mt-1 h-8 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {['5', '10', '15', '20'].map(n => <SelectItem key={n} value={n}>{n} questions</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label className="text-xs mb-2 block">Question Types</Label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'mcq', label: 'MCQ' },
                    { id: 'true_false', label: 'True/False' },
                    { id: 'fill_blank', label: 'Fill Blank' },
                    { id: 'subjective', label: 'Subjective' },
                  ].map(type => (
                    <div key={type.id} className="flex items-center gap-2">
                      <Checkbox
                        id={type.id}
                        checked={selectedTypes.includes(type.id)}
                        onCheckedChange={() => toggleType(type.id)}
                      />
                      <label htmlFor={type.id} className="text-xs cursor-pointer">{type.label}</label>
                    </div>
                  ))}
                </div>
              </div>
              <Button className="w-full gap-2" onClick={generateQuiz}>
                <Zap className="h-4 w-4" />
                Generate Quiz
              </Button>
            </CardContent>
          </Card>

          {/* Previous quizzes */}
          <Card className="lg:col-span-3">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Your Quizzes</CardTitle>
              <CardDescription>{initialQuizzes.length} quizzes created</CardDescription>
            </CardHeader>
            <CardContent>
              {initialQuizzes.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Brain className="h-12 w-12 text-muted-foreground/40 mb-4" />
                  <p className="text-muted-foreground">No quizzes yet</p>
                  <p className="text-sm text-muted-foreground mt-1">Generate your first quiz!</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {initialQuizzes.map(q => {
                    const attempts = q.quiz_attempts || []
                    const lastAttempt = attempts[0]
                    const avgScore = lastAttempt
                      ? Math.round((lastAttempt.score / Math.max(lastAttempt.total_questions, 1)) * 100)
                      : null

                    return (
                      <div key={q.id} className="flex items-center gap-3 rounded-lg border border-border p-3 hover:bg-accent/40 transition-colors">
                        <Brain className="h-4 w-4 text-primary shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{q.title}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Badge variant="secondary" className="text-xs py-0 h-4">{q.difficulty}</Badge>
                            <span className="text-xs text-muted-foreground">{q.total_questions} questions</span>
                          </div>
                        </div>
                        {avgScore !== null && (
                          <span className={`text-sm font-semibold ${getScoreColor(avgScore)}`}>{avgScore}%</span>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {mode === 'generating' && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-lg font-medium">Generating your quiz...</p>
            <p className="text-sm text-muted-foreground mt-1">AI is crafting {questionCount} questions</p>
          </CardContent>
        </Card>
      )}

      {mode === 'taking' && quiz && currentQ && (
        <div className="space-y-4 max-w-2xl mx-auto">
          <div className="flex items-center justify-between">
            <Button variant="outline" size="sm" onClick={() => setMode('list')}>← Back</Button>
            <div className="text-sm text-muted-foreground">Question {currentIndex + 1} of {quiz.questions.length}</div>
            <Badge variant="outline">{currentQ.type.replace('_', ' ')}</Badge>
          </div>
          <Progress value={((currentIndex) / quiz.questions.length) * 100} className="h-1.5" />

          <Card>
            <CardHeader>
              <CardTitle className="text-base leading-relaxed">{currentQ.question}</CardTitle>
            </CardHeader>
            <CardContent>
              {currentQ.type === 'mcq' && currentQ.options && (
                <RadioGroup value={answers[currentIndex] || ''} onValueChange={v => setAnswers(prev => ({ ...prev, [currentIndex]: v }))}>
                  <div className="space-y-2">
                    {currentQ.options.map((option, i) => (
                      <div key={i} className={cn(
                        'flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors',
                        answers[currentIndex] === option ? 'border-primary bg-primary/5' : 'border-border hover:bg-accent/40'
                      )}>
                        <RadioGroupItem value={option} id={`opt-${i}`} />
                        <label htmlFor={`opt-${i}`} className="text-sm cursor-pointer flex-1">{option}</label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              )}

              {currentQ.type === 'true_false' && (
                <RadioGroup value={answers[currentIndex] || ''} onValueChange={v => setAnswers(prev => ({ ...prev, [currentIndex]: v }))}>
                  <div className="grid grid-cols-2 gap-3">
                    {['True', 'False'].map(opt => (
                      <div key={opt} className={cn(
                        'flex items-center justify-center gap-2 rounded-lg border p-4 cursor-pointer transition-colors',
                        answers[currentIndex] === opt ? 'border-primary bg-primary/5' : 'border-border hover:bg-accent/40'
                      )}>
                        <RadioGroupItem value={opt} id={opt} />
                        <label htmlFor={opt} className="text-sm font-medium cursor-pointer">{opt}</label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              )}

              {(currentQ.type === 'fill_blank' || currentQ.type === 'subjective') && (
                <Textarea
                  placeholder="Type your answer..."
                  value={answers[currentIndex] || ''}
                  onChange={e => setAnswers(prev => ({ ...prev, [currentIndex]: e.target.value }))}
                  rows={currentQ.type === 'subjective' ? 5 : 2}
                  className="text-sm"
                />
              )}
            </CardContent>
            <CardFooter className="flex justify-between gap-3">
              <Button variant="outline" size="sm" onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))} disabled={currentIndex === 0}>
                <ChevronLeft className="h-4 w-4" />
              </Button>

              {currentIndex < quiz.questions.length - 1 ? (
                <Button onClick={() => setCurrentIndex(prev => prev + 1)} className="flex-1 gap-2">
                  Next <ChevronRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button onClick={submitQuiz} disabled={isSubmitting} className="flex-1 gap-2 bg-emerald-500 hover:bg-emerald-600">
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trophy className="h-4 w-4" />}
                  Submit Quiz
                </Button>
              )}
            </CardFooter>
          </Card>
        </div>
      )}

      {mode === 'results' && results && (
        <div className="space-y-4 max-w-2xl mx-auto">
          <Card className="text-center py-8">
            <CardContent>
              <Trophy className="h-12 w-12 text-amber-400 mx-auto mb-3" />
              <h3 className="text-2xl font-bold">{Math.round((results.score / results.questions.length) * 100)}%</h3>
              <p className="text-muted-foreground mt-1">
                {results.score} out of {results.questions.length} correct
              </p>
              <div className="flex gap-3 justify-center mt-4">
                <Button variant="outline" onClick={() => setMode('list')} className="gap-2">
                  <RotateCcw className="h-4 w-4" /> New Quiz
                </Button>
                <Button onClick={() => { setMode('taking'); setCurrentIndex(0); setAnswers({}); }} className="gap-2">
                  <Play className="h-4 w-4" /> Retake
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {results.questions.map((q, i) => (
              <Card key={i} className={cn('border', q.isCorrect ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-rose-500/30 bg-rose-500/5')}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-2">
                    {q.isCorrect ? <CheckCircle className="h-5 w-5 text-emerald-400 mt-0.5 shrink-0" /> : <XCircle className="h-5 w-5 text-rose-400 mt-0.5 shrink-0" />}
                    <div className="flex-1">
                      <p className="text-sm font-medium">{q.question}</p>
                      {!q.isCorrect && (
                        <p className="text-sm text-emerald-400 mt-1">✓ {q.correctAnswer}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-2">{q.explanation}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
