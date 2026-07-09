'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import type { LearningMaterial, GeneratedNote } from '@/types/database.types'
import {
  Upload, FileText, Link2, Type, Brain, Zap, BookOpen,
  FileUp, CheckCircle2, Loader2, Sparkles, Clock, ChevronRight, Eye
} from 'lucide-react'
import { formatDate, formatRelativeTime } from '@/lib/utils'

interface LearningHubClientProps {
  materials: LearningMaterial[]
  notes: GeneratedNote[]
}

export function LearningHubClient({ materials: initialMaterials, notes: initialNotes }: LearningHubClientProps) {
  const [materials, setMaterials] = useState(initialMaterials)
  const [notes, setNotes] = useState(initialNotes)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [textContent, setTextContent] = useState('')
  const [urlInput, setUrlInput] = useState('')
  const [titleInput, setTitleInput] = useState('')
  const [generatingNotes, setGeneratingNotes] = useState<string | null>(null)
  const [selectedNote, setSelectedNote] = useState<GeneratedNote | null>(null)

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file) return

    setUploading(true)
    setUploadProgress(10)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('title', titleInput || file.name.replace(/\.[^.]+$/, ''))

      setUploadProgress(40)
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      setUploadProgress(80)

      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      setMaterials(prev => [data.material, ...prev])
      setUploadProgress(100)
      toast.success('File uploaded successfully!')
      setTitleInput('')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Upload failed')
    } finally {
      setTimeout(() => { setUploading(false); setUploadProgress(0) }, 1000)
    }
  }, [titleInput])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'text/plain': ['.txt'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
  })

  const handleTextSubmit = async () => {
    if (!textContent.trim()) return toast.error('Please enter some content')

    setUploading(true)
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: titleInput || 'Text Note',
          type: 'text',
          content: textContent,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      // Create material directly via API
      const matRes = await fetch('/api/upload', {
        method: 'POST',
        body: (() => {
          const fd = new FormData()
          fd.append('file', new File([textContent], (titleInput || 'note') + '.txt', { type: 'text/plain' }))
          fd.append('title', titleInput || 'Text Note')
          return fd
        })(),
      })
      const matData = await matRes.json()
      if (matRes.ok) {
        setMaterials(prev => [matData.material, ...prev])
        toast.success('Content saved!')
        setTextContent('')
        setTitleInput('')
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to save')
    } finally {
      setUploading(false)
    }
  }

  const generateNotes = async (materialId: string) => {
    setGeneratingNotes(materialId)
    try {
      const res = await fetch('/api/ai/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ materialId, style: 'detailed' }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      if (data.savedId) {
        const newNote: GeneratedNote = {
          id: data.savedId,
          user_id: '',
          material_id: materialId,
          title: 'Generated Notes',
          summary: data.notes.summary,
          key_concepts: data.notes.keyConcepts,
          important_points: data.notes.importantPoints,
          formula_sheet: data.notes.formulaSheet,
          cheat_sheet: data.notes.cheatSheet,
          full_notes: data.notes.fullNotes,
          topic: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
        setNotes(prev => [newNote, ...prev])
        setSelectedNote(newNote)
      }
      toast.success('Notes generated!')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to generate notes')
    } finally {
      setGeneratingNotes(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Learning Hub</h2>
          <p className="text-sm text-muted-foreground">Upload materials and generate AI-powered study notes</p>
        </div>
        <Badge variant="outline" className="gap-1">
          <BookOpen className="h-3 w-3" />
          {materials.length} materials
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Upload section */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Upload className="h-4 w-4 text-primary" />
                Add Content
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="file">
                <TabsList className="grid w-full grid-cols-3 mb-4">
                  <TabsTrigger value="file" className="text-xs gap-1">
                    <FileUp className="h-3.5 w-3.5" /> File
                  </TabsTrigger>
                  <TabsTrigger value="text" className="text-xs gap-1">
                    <Type className="h-3.5 w-3.5" /> Text
                  </TabsTrigger>
                  <TabsTrigger value="url" className="text-xs gap-1">
                    <Link2 className="h-3.5 w-3.5" /> URL
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="file" className="space-y-3">
                  <div>
                    <Label className="text-xs">Title (optional)</Label>
                    <Input
                      placeholder="Give it a name..."
                      value={titleInput}
                      onChange={e => setTitleInput(e.target.value)}
                      className="mt-1 h-8 text-sm"
                    />
                  </div>

                  <div
                    {...getRootProps()}
                    className={`
                      flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 cursor-pointer transition-all
                      ${isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-accent/30'}
                    `}
                  >
                    <input {...getInputProps()} />
                    <motion.div animate={{ scale: isDragActive ? 1.1 : 1 }}>
                      <FileUp className="h-8 w-8 text-muted-foreground mb-2" />
                    </motion.div>
                    <p className="text-sm font-medium">
                      {isDragActive ? 'Drop it here!' : 'Drop file or click'}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">PDF, DOCX, TXT • Max 10MB</p>
                  </div>

                  {uploading && (
                    <div className="space-y-1">
                      <Progress value={uploadProgress} className="h-1.5" />
                      <p className="text-xs text-muted-foreground text-center">
                        {uploadProgress < 100 ? 'Uploading...' : 'Done!'}
                      </p>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="text" className="space-y-3">
                  <div>
                    <Label className="text-xs">Title</Label>
                    <Input
                      placeholder="Note title..."
                      value={titleInput}
                      onChange={e => setTitleInput(e.target.value)}
                      className="mt-1 h-8 text-sm"
                    />
                  </div>
                  <Textarea
                    placeholder="Paste your notes, text, or content here..."
                    value={textContent}
                    onChange={e => setTextContent(e.target.value)}
                    rows={6}
                    className="text-sm resize-none"
                  />
                  <Button
                    size="sm"
                    className="w-full gap-2"
                    onClick={handleTextSubmit}
                    disabled={!textContent.trim() || uploading}
                  >
                    {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                    Save Content
                  </Button>
                </TabsContent>

                <TabsContent value="url" className="space-y-3">
                  <div>
                    <Label className="text-xs">Title</Label>
                    <Input
                      placeholder="Content title..."
                      value={titleInput}
                      onChange={e => setTitleInput(e.target.value)}
                      className="mt-1 h-8 text-sm"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">URL</Label>
                    <div className="flex gap-2 mt-1">
                      <Input
                        placeholder="https://..."
                        value={urlInput}
                        onChange={e => setUrlInput(e.target.value)}
                        className="h-8 text-sm"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">YouTube & web URLs supported</p>
                  <Button size="sm" className="w-full gap-2" disabled>
                    <Link2 className="h-4 w-4" />
                    Coming Soon
                  </Button>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Materials list */}
        <div className="lg:col-span-3 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Your Materials</CardTitle>
              <CardDescription>{materials.length} items in your library</CardDescription>
            </CardHeader>
            <CardContent>
              {materials.length === 0 ? (
                <div className="flex flex-col items-center py-12 text-center">
                  <BookOpen className="h-12 w-12 text-muted-foreground/40 mb-4" />
                  <p className="text-muted-foreground">No materials yet</p>
                  <p className="text-sm text-muted-foreground mt-1">Upload a file or paste text to get started</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                  {materials.map((material) => (
                    <motion.div
                      key={material.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center gap-3 rounded-xl border border-border p-3 hover:bg-accent/40 transition-colors group"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                        <FileText className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{material.title}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">{formatRelativeTime(material.created_at)}</span>
                          <Badge variant="secondary" className="text-xs py-0 h-4">{material.type.toUpperCase()}</Badge>
                        </div>
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 gap-1 text-xs"
                          onClick={() => generateNotes(material.id)}
                          disabled={generatingNotes === material.id}
                        >
                          {generatingNotes === material.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="h-3.5 w-3.5" />
                          )}
                          Notes
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Generated Notes */}
          {notes.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Brain className="h-4 w-4 text-primary" />
                  Generated Notes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {notes.slice(0, 5).map(note => (
                    <div
                      key={note.id}
                      className="flex items-start gap-3 rounded-lg border border-border p-3 cursor-pointer hover:bg-accent/40 transition-colors"
                      onClick={() => setSelectedNote(selectedNote?.id === note.id ? null : note)}
                    >
                      <Brain className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{note.title}</p>
                        {selectedNote?.id === note.id && note.summary && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mt-2 text-sm text-muted-foreground"
                          >
                            {note.summary}
                          </motion.div>
                        )}
                      </div>
                      <ChevronRight className={`h-4 w-4 text-muted-foreground shrink-0 transition-transform ${selectedNote?.id === note.id ? 'rotate-90' : ''}`} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
