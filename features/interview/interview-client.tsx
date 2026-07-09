'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { Mic, Loader2, ChevronRight, ChevronLeft, Trophy, Star, CheckCircle, AlertCircle, RotateCcw } from 'lucide-react'

interface Question { question: string; category: string; difficulty: string; sampleAnswer?: string }
interface Session { id: string; role: string; type: string; difficulty: string | null; total_questions: number; overall_score: number | null; created_at: string }
interface Feedback { score: number; strengths: string[]; improvements: string[]; detailedFeedback: string; suggestedAnswer: string }

interface InterviewClientProps { sessions: Session[] }

type Mode = 'setup' | 'generating' | 'interview' | 'results'

export function InterviewClient({ sessions: initialSessions }: InterviewClientProps) {
  const [mode, setMode] = useState<Mode>('setup')
  const [role, setRole] = useState('')
  const [type, setType] = useState('technical')
  const [difficulty, setDifficulty] = useState('medium')
  const [questionCount, setQuestionCount] = useState('10')
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [feedbacks, setFeedbacks] = useState<Record<number, Feedback>>({})
  const [isEvaluating, setIsEvaluating] = useState(false)
  const [allFeedbackLoaded, setAllFeedbackLoaded] = useState(false)

  const startInterview = async () => {
    if (!role.trim()) { toast.error('Enter a role'); return }
    setMode('generating')
    try {
      const res = await fetch('/api/ai/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, type, difficulty, questionCount: parseInt(questionCount) }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setQuestions(data.questions)
      setCurrentIndex(0)
      setAnswers({})
      setFeedbacks({})
      setMode('interview')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed')
      setMode('setup')
    }
  }

  const evaluateAnswer = async () => {
    if (!answers[currentIndex]?.trim()) { toast.error('Provide an answer first'); return }
    setIsEvaluating(true)
    try {
      const res = await fetch('/api/ai/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'evaluate',
          sessionId: 'temp',
          questionId: 'temp-' + currentIndex,
          question: questions[currentIndex].question,
          answer: answers[currentIndex],
          role,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setFeedbacks(prev => ({ ...prev, [currentIndex]: data.feedback }))

      if (currentIndex === questions.length - 1) {
        setAllFeedbackLoaded(true)
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Evaluation failed')
    } finally {
      setIsEvaluating(false)
    }
  }

  const avgScore = Object.values(feedbacks).length > 0
    ? Math.round(Object.values(feedbacks).reduce((s, f) => s + f.score, 0) / Object.values(feedbacks).length)
    : 0

  const currentQ = questions[currentIndex]
  const currentFeedback = feedbacks[currentIndex]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Interview Simulator</h2>
        <p className="text-sm text-muted-foreground">Practice with AI-generated interview questions and get instant feedback</p>
      </div>

      {mode === 'setup' && (
        <div className="grid gap-6 lg:grid-cols-5">
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Mic className="h-4 w-4 text-primary" />
                Start Interview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-xs">Role / Position</Label>
                <Input placeholder="e.g., Frontend Developer" value={role} onChange={e => setRole(e.target.value)} className="mt-1 h-8 text-sm" />
              </div>
              <div>
                <Label className="text-xs">Interview Type</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger className="mt-1 h-8"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="technical">Technical</SelectItem>
                    <SelectItem value="hr">HR / Cultural</SelectItem>
                    <SelectItem value="behavioral">Behavioral</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs">Difficulty</Label>
                  <Select value={difficulty} onValueChange={setDifficulty}>
                    <SelectTrigger className="mt-1 h-8"><SelectValue /></SelectTrigger>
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
                    <SelectTrigger className="mt-1 h-8"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {['5', '10', '15'].map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button className="w-full gap-2" onClick={startInterview}>
                <Mic className="h-4 w-4" />Start Interview
              </Button>
            </CardContent>
          </Card>

          <Card className="lg:col-span-3">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Past Sessions</CardTitle>
            </CardHeader>
            <CardContent>
              {initialSessions.length === 0 ? (
                <div className="flex flex-col items-center py-12 text-center">
                  <Mic className="h-12 w-12 text-muted-foreground/40 mb-3" />
                  <p className="text-muted-foreground">No sessions yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {initialSessions.map(s => (
                    <div key={s.id} className="flex items-center gap-3 rounded-lg border p-3">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{s.role}</p>
                        <div className="flex gap-2 mt-0.5">
                          <Badge variant="secondary" className="text-xs">{s.type}</Badge>
                          <Badge variant="secondary" className="text-xs">{s.difficulty || 'medium'}</Badge>
                        </div>
                      </div>
                      {s.overall_score && <span className="text-sm font-bold text-primary">{s.overall_score}%</span>}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {mode === 'generating' && (
        <Card>
          <CardContent className="flex flex-col items-center py-20">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-lg font-medium">Preparing your interview...</p>
            <p className="text-sm text-muted-foreground mt-1">Generating {questionCount} questions for {role}</p>
          </CardContent>
        </Card>
      )}

      {mode === 'interview' && currentQ && (
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="flex items-center justify-between">
            <Button variant="outline" size="sm" onClick={() => setMode('setup')}>← Exit</Button>
            <p className="text-sm text-muted-foreground">Question {currentIndex + 1} of {questions.length}</p>
            {allFeedbackLoaded && (
              <Button size="sm" onClick={() => setMode('results')} className="gap-1">
                View Results <Trophy className="h-4 w-4" />
              </Button>
            )}
          </div>
          <Progress value={(currentIndex / questions.length) * 100} className="h-1.5" />

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="outline">{currentQ.category}</Badge>
                <Badge variant="outline">{currentQ.difficulty}</Badge>
              </div>
              <CardTitle className="text-base leading-relaxed">{currentQ.question}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                placeholder="Type your answer here..."
                value={answers[currentIndex] || ''}
                onChange={e => setAnswers(prev => ({ ...prev, [currentIndex]: e.target.value }))}
                rows={6}
                className="text-sm resize-none"
              />

              {!currentFeedback && (
                <Button className="w-full gap-2" onClick={evaluateAnswer} disabled={isEvaluating || !answers[currentIndex]?.trim()}>
                  {isEvaluating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Star className="h-4 w-4" />}
                  {isEvaluating ? 'Evaluating...' : 'Submit & Get Feedback'}
                </Button>
              )}

              {currentFeedback && (
                <div className="space-y-3 pt-3 border-t border-border">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">AI Feedback</p>
                    <Badge className="bg-primary/10 text-primary">{currentFeedback.score}/100</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{currentFeedback.detailedFeedback}</p>
                  <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/20 p-3">
                    <p className="text-xs font-medium text-emerald-400 mb-1">Model Answer</p>
                    <p className="text-sm">{currentFeedback.suggestedAnswer}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))} disabled={currentIndex === 0}>
              <ChevronLeft className="h-4 w-4 mr-1" />Prev
            </Button>
            <Button className="flex-1" onClick={() => setCurrentIndex(prev => Math.min(questions.length - 1, prev + 1))} disabled={currentIndex === questions.length - 1}>
              Next<ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {mode === 'results' && (
        <div className="max-w-2xl mx-auto space-y-4">
          <Card className="text-center py-8">
            <CardContent>
              <Trophy className="h-12 w-12 text-amber-400 mx-auto mb-3" />
              <p className="text-3xl font-bold">{avgScore}/100</p>
              <p className="text-muted-foreground">Overall Score</p>
              <Button onClick={() => setMode('setup')} className="mt-4 gap-2">
                <RotateCcw className="h-4 w-4" />New Interview
              </Button>
            </CardContent>
          </Card>
          {Object.entries(feedbacks).map(([idx, fb]) => (
            <Card key={idx}>
              <CardContent className="p-4">
                <p className="text-sm font-medium text-muted-foreground mb-1">Q{parseInt(idx) + 1}</p>
                <p className="text-sm font-medium mb-2">{questions[parseInt(idx)]?.question}</p>
                <div className="flex items-center gap-2 text-sm">
                  <Badge className="bg-primary/10 text-primary">{fb.score}/100</Badge>
                  <span className="text-muted-foreground truncate">{fb.detailedFeedback.substring(0, 80)}...</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
