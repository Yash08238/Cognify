'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { Slider } from '@/components/ui/slider'
import { Briefcase, Target, Loader2, Plus, X, TrendingUp, FileText, Star, AlertCircle, CheckCircle2 } from 'lucide-react'

interface Skill { id: string; name: string; proficiency: number; category: string | null }
interface CareerGoal { id: string; target_role: string; target_company: string | null; description: string | null }

interface CareerCoachClientProps {
  goals: CareerGoal[]
  skills: Skill[]
  resumes: Array<{ id: string; file_name: string | null; created_at: string }>
}

export function CareerCoachClient({ goals: initialGoals, skills: initialSkills, resumes }: CareerCoachClientProps) {
  const [goals, setGoals] = useState(initialGoals)
  const [skills, setSkills] = useState(initialSkills)
  const [targetRole, setTargetRole] = useState('')
  const [newSkillName, setNewSkillName] = useState('')
  const [newSkillLevel, setNewSkillLevel] = useState(50)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState<{
    targetRole: string
    currentSkillsScore: number
    requiredSkills: Array<{ skill: string; required: number; current: number; gap: number }>
    prioritizedLearningPath: string[]
    estimatedTimeToReady: string
    recommendations: string[]
  } | null>(null)
  const [resumeText, setResumeText] = useState('')
  const [resumeAnalysis, setResumeAnalysis] = useState<{
    overallScore: number
    atsScore: number
    strengths: string[]
    improvements: string[]
    missingKeywords: string[]
    recommendations: string
  } | null>(null)
  const [isAnalyzingResume, setIsAnalyzingResume] = useState(false)
  const [roleInput, setRoleInput] = useState('')

  const addSkill = () => {
    if (!newSkillName.trim()) return
    const skill: Skill = {
      id: Date.now().toString(),
      name: newSkillName,
      proficiency: newSkillLevel,
      category: null,
    }
    setSkills(prev => [...prev, skill])
    setNewSkillName('')
    setNewSkillLevel(50)
  }

  const removeSkill = (id: string) => setSkills(prev => prev.filter(s => s.id !== id))

  const analyzeSkillGap = async () => {
    if (!targetRole.trim()) { toast.error('Enter a target role'); return }
    if (skills.length === 0) { toast.error('Add at least one skill'); return }

    setIsAnalyzing(true)
    try {
      const res = await fetch('/api/ai/skill-gap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetRole,
          currentSkills: skills.map(s => ({ name: s.name, level: s.proficiency })),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setAnalysis(data.analysis)
      toast.success('Skill gap analyzed!')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Analysis failed')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const analyzeResume = async () => {
    if (!resumeText.trim()) { toast.error('Paste your resume text'); return }
    setIsAnalyzingResume(true)
    try {
      const fd = new FormData()
      fd.append('resumeText', resumeText)
      if (roleInput) fd.append('targetRole', roleInput)

      const res = await fetch('/api/ai/resume', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setResumeAnalysis(data.analysis)
      toast.success('Resume analyzed!')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Analysis failed')
    } finally {
      setIsAnalyzingResume(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Career Coach</h2>
        <p className="text-sm text-muted-foreground">Analyze skill gaps, review your resume, and plan your career path</p>
      </div>

      <Tabs defaultValue="skillgap">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="skillgap" className="gap-2"><Target className="h-4 w-4" />Skill Gap</TabsTrigger>
          <TabsTrigger value="resume" className="gap-2"><FileText className="h-4 w-4" />Resume</TabsTrigger>
        </TabsList>

        <TabsContent value="skillgap" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-5">
            <Card className="lg:col-span-2">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Your Skills</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-xs">Target Role</Label>
                  <Input placeholder="e.g., Senior React Developer" value={targetRole} onChange={e => setTargetRole(e.target.value)} className="mt-1 h-8 text-sm" />
                </div>

                <div className="space-y-2">
                  <div className="flex gap-2">
                    <Input placeholder="Skill name" value={newSkillName} onChange={e => setNewSkillName(e.target.value)} className="h-8 text-sm flex-1" />
                    <Button size="sm" variant="outline" onClick={addSkill} className="h-8 px-2">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Proficiency</span><span>{newSkillLevel}%</span>
                    </div>
                    <Slider value={[newSkillLevel]} onValueChange={(v) => setNewSkillLevel(Array.isArray(v) ? v[0] : v)} min={0} max={100} step={5} />
                  </div>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {skills.map(skill => (
                    <div key={skill.id} className="flex items-center gap-2 rounded-lg border border-border px-2.5 py-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-sm truncate">{skill.name}</span>
                          <span className="text-xs text-muted-foreground ml-2">{skill.proficiency}%</span>
                        </div>
                        <Progress value={skill.proficiency} className="h-1 mt-1" />
                      </div>
                      <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={() => removeSkill(skill.id)}>
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>

                <Button className="w-full gap-2" onClick={analyzeSkillGap} disabled={isAnalyzing}>
                  {isAnalyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <TrendingUp className="h-4 w-4" />}
                  Analyze Gap
                </Button>
              </CardContent>
            </Card>

            <div className="lg:col-span-3">
              {analysis ? (
                <div className="space-y-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="text-sm text-muted-foreground">Readiness Score</p>
                          <p className="text-3xl font-bold text-primary">{analysis.currentSkillsScore}%</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Time to Ready</p>
                          <p className="font-semibold">{analysis.estimatedTimeToReady}</p>
                        </div>
                      </div>
                      <Progress value={analysis.currentSkillsScore} className="h-2" />
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Required Skills</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {analysis.requiredSkills.slice(0, 8).map((skill, i) => (
                        <div key={i}>
                          <div className="flex justify-between text-sm mb-1">
                            <span>{skill.skill}</span>
                            <span className="text-muted-foreground">{skill.current}% / {skill.required}%</span>
                          </div>
                          <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                            <div className="h-full bg-primary/30 relative rounded-full" style={{ width: `${skill.required}%` }}>
                              <div className="absolute left-0 top-0 h-full bg-primary rounded-full" style={{ width: `${(skill.current / skill.required) * 100}%` }} />
                            </div>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Learning Path</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ol className="space-y-2">
                        {analysis.prioritizedLearningPath.map((step, i) => (
                          <li key={i} className="flex gap-3 text-sm">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">{i + 1}</span>
                            {step}
                          </li>
                        ))}
                      </ol>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-20 text-center">
                    <Target className="h-12 w-12 text-muted-foreground/40 mb-4" />
                    <p className="text-muted-foreground">Add your skills and analyze gaps</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="resume" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-5">
            <Card className="lg:col-span-2">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Resume Analysis</CardTitle>
                <CardDescription>Paste your resume text for AI analysis</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-xs">Target Role (optional)</Label>
                  <Input placeholder="e.g., Software Engineer" value={roleInput} onChange={e => setRoleInput(e.target.value)} className="mt-1 h-8 text-sm" />
                </div>
                <div>
                  <Label className="text-xs">Resume Text</Label>
                  <Textarea placeholder="Paste your resume content here..." value={resumeText} onChange={e => setResumeText(e.target.value)} rows={10} className="mt-1 text-sm resize-none" />
                </div>
                <Button className="w-full gap-2" onClick={analyzeResume} disabled={isAnalyzingResume}>
                  {isAnalyzingResume ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
                  Analyze Resume
                </Button>
              </CardContent>
            </Card>

            <div className="lg:col-span-3">
              {resumeAnalysis ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Card>
                      <CardContent className="p-4 text-center">
                        <p className="text-xs text-muted-foreground mb-1">Overall Score</p>
                        <p className="text-3xl font-bold text-primary">{resumeAnalysis.overallScore}/100</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4 text-center">
                        <p className="text-xs text-muted-foreground mb-1">ATS Score</p>
                        <p className="text-3xl font-bold text-amber-400">{resumeAnalysis.atsScore}/100</p>
                      </CardContent>
                    </Card>
                  </div>

                  <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm text-emerald-400">Strengths</CardTitle></CardHeader>
                    <CardContent>
                      {resumeAnalysis.strengths.map((s, i) => (
                        <div key={i} className="flex gap-2 items-start text-sm py-1">
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />{s}
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm text-rose-400">Improvements</CardTitle></CardHeader>
                    <CardContent>
                      {resumeAnalysis.improvements.map((s, i) => (
                        <div key={i} className="flex gap-2 items-start text-sm py-1">
                          <AlertCircle className="h-4 w-4 text-rose-400 mt-0.5 shrink-0" />{s}
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  {resumeAnalysis.missingKeywords.length > 0 && (
                    <Card>
                      <CardHeader className="pb-2"><CardTitle className="text-sm">Missing Keywords</CardTitle></CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-2">
                          {resumeAnalysis.missingKeywords.map((k, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">{k}</Badge>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              ) : (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-20 text-center">
                    <FileText className="h-12 w-12 text-muted-foreground/40 mb-4" />
                    <p className="text-muted-foreground">Paste your resume to get AI-powered feedback</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
