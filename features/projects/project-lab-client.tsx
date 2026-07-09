'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Wrench, Loader2, Plus, X, Clock, Code2, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react'

interface ProjectRoadmap { phase: string; tasks: string[]; duration: string }
interface ProjectIdea {
  title: string
  description: string
  difficulty: string
  techStack: string[]
  features: string[]
  roadmap: ProjectRoadmap[]
  estimatedHours: number
  learningOutcomes: string[]
  category: string
}
interface Project {
  id: string
  title: string
  description: string | null
  difficulty: string | null
  tech_stack: unknown
  roadmap: unknown
  estimated_hours: number | null
  category: string | null
  created_at: string
}

interface ProjectLabClientProps { projects: Project[] }

const CATEGORIES = ['Web Development', 'Mobile App', 'Machine Learning', 'Data Science', 'DevOps', 'Game Dev', 'CLI Tool', 'API Service']
const SKILL_SUGGESTIONS = ['React', 'Node.js', 'Python', 'TypeScript', 'Next.js', 'PostgreSQL', 'Docker', 'FastAPI', 'Flutter', 'Java']

export function ProjectLabClient({ projects: initialProjects }: ProjectLabClientProps) {
  const [projects, setProjects] = useState(initialProjects)
  const [skills, setSkills] = useState<string[]>([])
  const [newSkill, setNewSkill] = useState('')
  const [level, setLevel] = useState('intermediate')
  const [category, setCategory] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedProject, setGeneratedProject] = useState<ProjectIdea | null>(null)
  const [expandedProject, setExpandedProject] = useState<string | null>(null)
  const [expandedPhase, setExpandedPhase] = useState<number | null>(null)

  const addSkill = (skill?: string) => {
    const s = skill || newSkill.trim()
    if (!s || skills.includes(s)) return
    setSkills(prev => [...prev, s])
    setNewSkill('')
  }

  const removeSkill = (skill: string) => setSkills(prev => prev.filter(s => s !== skill))

  const generateProject = async () => {
    if (skills.length === 0) { toast.error('Add at least one skill'); return }
    setIsGenerating(true)
    try {
      const res = await fetch('/api/ai/project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skills, level, category: category || undefined }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setGeneratedProject(data.project)

      const newProject: Project = {
        id: data.savedId || Date.now().toString(),
        title: data.project.title,
        description: data.project.description,
        difficulty: data.project.difficulty,
        tech_stack: data.project.techStack,
        roadmap: data.project.roadmap,
        estimated_hours: data.project.estimatedHours,
        category: data.project.category,
        created_at: new Date().toISOString(),
      }
      setProjects(prev => [newProject, ...prev])
      toast.success('Project idea generated!')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed')
    } finally {
      setIsGenerating(false)
    }
  }

  const difficultyColors: Record<string, string> = {
    beginner: 'text-emerald-400 bg-emerald-400/10',
    intermediate: 'text-amber-400 bg-amber-400/10',
    advanced: 'text-rose-400 bg-rose-400/10',
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Project Lab</h2>
        <p className="text-sm text-muted-foreground">Generate portfolio-worthy project ideas based on your skills</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Generator */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Wrench className="h-4 w-4 text-primary" />
              Generate Project
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label className="text-xs">Your Skills</Label>
              <div className="flex gap-2 mt-1">
                <Input placeholder="Add skill..." value={newSkill} onChange={e => setNewSkill(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addSkill()} className="h-8 text-sm flex-1" />
                <Button size="sm" variant="outline" onClick={() => addSkill()} className="h-8 px-2">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {SKILL_SUGGESTIONS.filter(s => !skills.includes(s)).slice(0, 5).map(s => (
                  <button key={s} onClick={() => addSkill(s)} className="text-xs px-2 py-0.5 rounded border border-dashed border-border hover:border-primary hover:text-primary transition-colors">{s}</button>
                ))}
              </div>
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {skills.map(s => (
                    <Badge key={s} variant="secondary" className="gap-1 text-xs">
                      {s} <button onClick={() => removeSkill(s)}><X className="h-3 w-3" /></button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Level</Label>
                <Select value={level} onValueChange={setLevel}>
                  <SelectTrigger className="mt-1 h-8"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="mt-1 h-8"><SelectValue placeholder="Any" /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button className="w-full gap-2" onClick={generateProject} disabled={isGenerating}>
              {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wrench className="h-4 w-4" />}
              {isGenerating ? 'Generating...' : 'Generate Project Idea'}
            </Button>
          </CardContent>
        </Card>

        {/* Projects list + generated */}
        <div className="lg:col-span-3 space-y-4">
          {generatedProject && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="border-primary/30 bg-primary/5">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <Badge className={`text-xs mb-2 ${difficultyColors[generatedProject.difficulty] || ''}`}>{generatedProject.difficulty}</Badge>
                      <CardTitle className="text-base">{generatedProject.title}</CardTitle>
                      <CardDescription className="mt-1">{generatedProject.description}</CardDescription>
                    </div>
                    <div className="text-right shrink-0 ml-4">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        <span className="text-xs">{generatedProject.estimatedHours}h</span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-xs font-medium mb-1.5">Tech Stack</p>
                    <div className="flex flex-wrap gap-1.5">
                      {generatedProject.techStack.map((t, i) => (
                        <Badge key={i} variant="secondary" className="text-xs gap-1"><Code2 className="h-3 w-3" />{t}</Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium mb-1.5">Key Features</p>
                    <ul className="space-y-1">
                      {generatedProject.features.slice(0, 4).map((f, i) => (
                        <li key={i} className="text-sm text-muted-foreground flex gap-2">
                          <span className="text-primary mt-0.5">•</span>{f}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-xs font-medium mb-1.5">Roadmap</p>
                    <div className="space-y-2">
                      {generatedProject.roadmap.map((phase, i) => (
                        <div key={i} className="rounded-lg border border-border bg-background p-2.5">
                          <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpandedPhase(expandedPhase === i ? null : i)}>
                            <p className="text-sm font-medium">{phase.phase}</p>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">{phase.duration}</span>
                              {expandedPhase === i ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </div>
                          </div>
                          {expandedPhase === i && (
                            <ul className="mt-2 space-y-1">
                              {phase.tasks.map((task, j) => (
                                <li key={j} className="text-xs text-muted-foreground flex gap-2">
                                  <span className="text-primary">→</span>{task}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {projects.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Generated Projects ({projects.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {projects.map(p => (
                    <div key={p.id} className="flex items-center gap-3 rounded-lg border border-border p-2.5 hover:bg-accent/40 transition-colors">
                      <Wrench className="h-4 w-4 text-primary shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{p.title}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          {p.difficulty && <Badge className={`text-xs ${difficultyColors[p.difficulty] || ''}`}>{p.difficulty}</Badge>}
                          {p.estimated_hours && <span className="text-xs text-muted-foreground">{p.estimated_hours}h</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {projects.length === 0 && !generatedProject && (
            <Card>
              <CardContent className="flex flex-col items-center py-20 text-center">
                <Wrench className="h-12 w-12 text-muted-foreground/40 mb-4" />
                <p className="text-muted-foreground">No projects yet</p>
                <p className="text-sm text-muted-foreground mt-1">Add your skills and generate a project idea</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
