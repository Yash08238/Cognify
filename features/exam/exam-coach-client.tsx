'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { EXAM_OPTIONS } from '@/lib/utils'
import { GraduationCap, Loader2, Calendar, Clock, Target, BookOpen, ChevronDown, ChevronUp } from 'lucide-react'

interface ExamPlan {
  title: string
  totalWeeks: number
  hoursPerDay: number
  phases: Array<{
    name: string
    weeks: number
    topics: Array<{ name: string; hours: number; priority: 'high' | 'medium' | 'low' }>
  }>
  weeklySchedule: Record<string, string[]>
  mockTestSchedule: Array<{ week: number; type: string }>
}

interface ExamCoachClientProps {
  examPlans: Array<{
    id: string
    exam_name: string
    exam_date: string | null
    study_hours_per_day: number
    current_level: string | null
    plan_data: unknown
    is_active: boolean
    created_at: string
  }>
}

export function ExamCoachClient({ examPlans: initialPlans }: ExamCoachClientProps) {
  const [examPlans, setExamPlans] = useState(initialPlans)
  const [selectedExam, setSelectedExam] = useState('')
  const [examDate, setExamDate] = useState('')
  const [level, setLevel] = useState('beginner')
  const [hoursPerDay, setHoursPerDay] = useState(4)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedPlan, setGeneratedPlan] = useState<ExamPlan | null>(null)
  const [expandedPhase, setExpandedPhase] = useState<number | null>(0)
  const [activePlan, setActivePlan] = useState<typeof initialPlans[0] | null>(
    initialPlans.find(p => p.is_active) || null
  )

  const generatePlan = async () => {
    if (!selectedExam || !examDate) {
      toast.error('Please select an exam and exam date')
      return
    }

    setIsGenerating(true)
    try {
      const res = await fetch('/api/ai/exam-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examName: selectedExam,
          examDate,
          currentLevel: level,
          hoursPerDay,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      setGeneratedPlan(data.plan)

      const newPlan = {
        id: data.savedId || Date.now().toString(),
        exam_name: selectedExam,
        exam_date: examDate,
        study_hours_per_day: hoursPerDay,
        current_level: level,
        plan_data: data.plan,
        is_active: true,
        created_at: new Date().toISOString(),
      }
      setExamPlans(prev => [newPlan, ...prev])
      setActivePlan(newPlan)
      toast.success('Study plan generated!')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to generate plan')
    } finally {
      setIsGenerating(false)
    }
  }

  const priorityColors: Record<string, string> = {
    high: 'text-rose-400 bg-rose-400/10',
    medium: 'text-amber-400 bg-amber-400/10',
    low: 'text-emerald-400 bg-emerald-400/10',
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Exam Coach</h2>
        <p className="text-sm text-muted-foreground">Generate personalized study plans for competitive exams</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Generator */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-primary" />
              Create Study Plan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-xs">Select Exam</Label>
              <Select value={selectedExam} onValueChange={setSelectedExam}>
                <SelectTrigger className="mt-1 h-9">
                  <SelectValue placeholder="Choose exam..." />
                </SelectTrigger>
                <SelectContent>
                  {EXAM_OPTIONS.map(e => (
                    <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Exam Date</Label>
              <Input
                type="date"
                value={examDate}
                onChange={e => setExamDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="mt-1 h-9 text-sm"
              />
            </div>

            <div>
              <Label className="text-xs">Current Level</Label>
              <Select value={level} onValueChange={setLevel}>
                <SelectTrigger className="mt-1 h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="text-xs">Study Hours / Day</Label>
                <span className="text-sm font-semibold text-primary">{hoursPerDay}h</span>
              </div>
              <Slider
                value={[hoursPerDay]}
                onValueChange={(v) => setHoursPerDay(Array.isArray(v) ? v[0] : v)}
                min={1} max={12} step={1}
                className="py-1"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>1h</span><span>12h</span>
              </div>
            </div>

            <Button className="w-full gap-2" onClick={generatePlan} disabled={isGenerating}>
              {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Target className="h-4 w-4" />}
              {isGenerating ? 'Generating Plan...' : 'Generate Study Plan'}
            </Button>

            {examPlans.length > 0 && (
              <div className="pt-3 border-t border-border space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Previous Plans</p>
                {examPlans.slice(0, 3).map(plan => (
                  <div
                    key={plan.id}
                    onClick={() => { setActivePlan(plan); setGeneratedPlan(plan.plan_data as ExamPlan) }}
                    className={`rounded-lg border p-2.5 cursor-pointer transition-colors ${
                      activePlan?.id === plan.id ? 'border-primary bg-primary/5' : 'border-border hover:bg-accent/40'
                    }`}
                  >
                    <p className="text-sm font-medium">{plan.exam_name}</p>
                    <p className="text-xs text-muted-foreground">{plan.exam_date} • {plan.study_hours_per_day}h/day</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Plan display */}
        <div className="lg:col-span-3">
          {generatedPlan ? (
            <div className="space-y-4">
              <Card>
                <CardContent className="p-4">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <Calendar className="h-5 w-5 text-primary mx-auto mb-1" />
                      <p className="text-lg font-bold">{generatedPlan.totalWeeks}</p>
                      <p className="text-xs text-muted-foreground">Weeks</p>
                    </div>
                    <div>
                      <Clock className="h-5 w-5 text-amber-400 mx-auto mb-1" />
                      <p className="text-lg font-bold">{generatedPlan.hoursPerDay}h</p>
                      <p className="text-xs text-muted-foreground">Per Day</p>
                    </div>
                    <div>
                      <BookOpen className="h-5 w-5 text-emerald-400 mx-auto mb-1" />
                      <p className="text-lg font-bold">{generatedPlan.phases?.length || 0}</p>
                      <p className="text-xs text-muted-foreground">Phases</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {generatedPlan.phases?.map((phase, i) => (
                <Card key={i}>
                  <CardHeader
                    className="pb-2 cursor-pointer"
                    onClick={() => setExpandedPhase(expandedPhase === i ? null : i)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-sm">{phase.name}</CardTitle>
                        <CardDescription>{phase.weeks} weeks</CardDescription>
                      </div>
                      {expandedPhase === i ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </div>
                  </CardHeader>
                  {expandedPhase === i && (
                    <CardContent className="pt-0">
                      <div className="space-y-2">
                        {phase.topics?.map((topic, j) => (
                          <div key={j} className="flex items-center gap-3 rounded-lg bg-muted/50 px-3 py-2">
                            <Badge className={`text-xs shrink-0 ${priorityColors[topic.priority] || ''}`}>
                              {topic.priority}
                            </Badge>
                            <span className="text-sm flex-1">{topic.name}</span>
                            <span className="text-xs text-muted-foreground">{topic.hours}h</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))}

              {generatedPlan.mockTestSchedule?.length > 0 && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Mock Test Schedule</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {generatedPlan.mockTestSchedule.map((test, i) => (
                        <div key={i} className="flex items-center gap-3 rounded-lg border border-border px-3 py-2">
                          <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                            {i + 1}
                          </div>
                          <span className="text-sm">{test.type}</span>
                          <Badge variant="outline" className="ml-auto text-xs">Week {test.week}</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-20 text-center">
                <GraduationCap className="h-12 w-12 text-muted-foreground/40 mb-4" />
                <p className="text-muted-foreground font-medium">No study plan yet</p>
                <p className="text-sm text-muted-foreground mt-1">Select an exam and generate your personalized plan</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
