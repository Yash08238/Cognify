'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Profile } from '@/types/database.types'
import { FolderKanban, User, Code2, ExternalLink, Globe, Mail } from 'lucide-react'
import { getInitials } from '@/lib/utils'

const Github = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
)

const Linkedin = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
)

interface Project {
  id: string; title: string; description: string | null; difficulty: string | null
  tech_stack: unknown; estimated_hours: number | null; category: string | null
}
interface PortfolioClientProps {
  projects: Project[]
  profile: (Profile & {
    github_url?: string | null
    linkedin_url?: string | null
    website_url?: string | null
  }) | null
}

export function PortfolioClient({ projects, profile }: PortfolioClientProps) {
  const [name, setName] = useState(profile?.full_name || '')
  const [bio, setBio] = useState(profile?.bio || '')
  const [github, setGithub] = useState(profile?.github_url || '')
  const [linkedin, setLinkedin] = useState(profile?.linkedin_url || '')
  const [website, setWebsite] = useState(profile?.website_url || '')
  const [selectedProjects, setSelectedProjects] = useState<string[]>([])
  const [isSaving, setIsSaving] = useState(false)

  const toggleProject = (id: string) => {
    setSelectedProjects(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id])
  }

  const saveProfile = async () => {
    setIsSaving(true)
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: name, bio, github_url: github, linkedin_url: linkedin, website_url: website }),
      })
      if (!res.ok) throw new Error('Failed to save')
      toast.success('Portfolio updated!')
    } catch {
      toast.error('Failed to update portfolio')
    } finally {
      setIsSaving(false)
    }
  }

  const showcasedProjects = projects.filter(p => selectedProjects.includes(p.id))

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Portfolio Builder</h2>
        <p className="text-sm text-muted-foreground">Build your developer portfolio with AI-generated projects</p>
      </div>

      <Tabs defaultValue="edit">
        <TabsList className="grid w-full grid-cols-2 max-w-xs">
          <TabsTrigger value="edit">Edit</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="edit" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" />Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-xs">Full Name</Label>
                  <Input value={name} onChange={e => setName(e.target.value)} className="mt-1 h-8 text-sm" />
                </div>
                <div>
                  <Label className="text-xs">Bio</Label>
                  <Textarea value={bio} onChange={e => setBio(e.target.value)} rows={3} className="mt-1 text-sm resize-none" placeholder="Full-stack developer passionate about..." />
                </div>
                <div>
                  <Label className="text-xs flex items-center gap-1"><Github className="h-3 w-3" />GitHub URL</Label>
                  <Input value={github} onChange={e => setGithub(e.target.value)} placeholder="https://github.com/..." className="mt-1 h-8 text-sm" />
                </div>
                <div>
                  <Label className="text-xs flex items-center gap-1"><Linkedin className="h-3 w-3" />LinkedIn URL</Label>
                  <Input value={linkedin} onChange={e => setLinkedin(e.target.value)} placeholder="https://linkedin.com/in/..." className="mt-1 h-8 text-sm" />
                </div>
                <div>
                  <Label className="text-xs flex items-center gap-1"><Globe className="h-3 w-3" />Website</Label>
                  <Input value={website} onChange={e => setWebsite(e.target.value)} placeholder="https://yoursite.com" className="mt-1 h-8 text-sm" />
                </div>
                <Button className="w-full" onClick={saveProfile} disabled={isSaving}>Save Profile</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <FolderKanban className="h-4 w-4 text-primary" />Select Projects
                </CardTitle>
                <CardDescription>Choose which projects to showcase</CardDescription>
              </CardHeader>
              <CardContent>
                {projects.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No projects yet. Go to Project Lab to generate some!</p>
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto">
                    {projects.map(p => (
                      <div
                        key={p.id}
                        onClick={() => toggleProject(p.id)}
                        className={`flex items-center gap-3 rounded-lg border p-2.5 cursor-pointer transition-colors ${
                          selectedProjects.includes(p.id) ? 'border-primary bg-primary/5' : 'border-border hover:bg-accent/40'
                        }`}
                      >
                        <Code2 className="h-4 w-4 text-primary shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{p.title}</p>
                          <p className="text-xs text-muted-foreground truncate">{p.category}</p>
                        </div>
                        <div className={`h-4 w-4 rounded-full border-2 transition-colors ${selectedProjects.includes(p.id) ? 'bg-primary border-primary' : 'border-border'}`} />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="preview" className="mt-6">
          <Card className="max-w-3xl mx-auto">
            <CardContent className="p-8">
              <div className="flex items-start gap-6 mb-8">
                <Avatar className="h-20 w-20 text-2xl">
                  <AvatarFallback className="bg-primary/20 text-primary text-2xl font-bold">
                    {getInitials(name || 'User')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h1 className="text-2xl font-bold">{name || 'Your Name'}</h1>
                  <p className="text-muted-foreground mt-1">{bio || 'Your bio will appear here...'}</p>
                  <div className="flex gap-3 mt-3">
                    {github && <a href={github} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><Github className="h-4 w-4" />GitHub</a>}
                    {linkedin && <a href={linkedin} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><Linkedin className="h-4 w-4" />LinkedIn</a>}
                    {website && <a href={website} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><Globe className="h-4 w-4" />Website</a>}
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-lg font-semibold mb-4">Projects</h2>
                {showcasedProjects.length === 0 ? (
                  <p className="text-muted-foreground">Select projects from the Edit tab to showcase them here.</p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {showcasedProjects.map(p => (
                      <div key={p.id} className="rounded-xl border border-border p-4 hover:border-primary/30 transition-colors">
                        <h3 className="font-semibold">{p.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{p.description}</p>
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {(p.tech_stack as string[] || []).slice(0, 4).map((t: string, i: number) => (
                            <Badge key={i} variant="secondary" className="text-xs">{t}</Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
