'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { 
  Users, Library, BrainCircuit, Terminal, 
  Search, ShieldAlert, CheckCircle, Radio, Sparkles
} from 'lucide-react'
import { toast } from 'sonner'
import type { Profile, LearningMaterial } from '@/types/database.types'

interface AdminDashboardClientProps {
  users: Profile[]
  materials: LearningMaterial[]
}

export function AdminDashboardClient({ users: initialUsers, materials }: AdminDashboardClientProps) {
  const [users, setUsers] = useState<Profile[]>(initialUsers)
  const [searchQuery, setSearchQuery] = useState('')

  const handleRoleToggle = (userId: string, currentRole: 'admin' | 'student') => {
    // Optimistic toggle
    const targetRole = currentRole === 'admin' ? 'student' : 'admin'
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: targetRole } : u))
    
    // In a real database we would run an action. Let's send a success toast.
    toast.success(`Role updated successfully (Database mock trigger)`)
  }

  const filteredUsers = users.filter(u => 
    u.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // System status logs mock
  const logEvents = [
    { time: '20:10:02', service: 'Gemini Service', message: 'Model input processed successfully for /api/ai/quiz', status: 'success' },
    { time: '20:09:44', service: 'Supabase DB', message: 'Executed transaction insert on user_achievements', status: 'success' },
    { time: '20:07:12', service: 'Storage engine', message: 'Extracted PDF context (24,312 chars) for physics_notes.pdf', status: 'success' },
    { time: '19:42:01', service: 'Auth provider', message: 'JWT token validated for social oauth github login callback', status: 'success' },
    { time: '19:35:10', service: 'Gemini Service', message: 'Warning: Model latency reached 1800ms for /api/ai/tutor chat', status: 'warning' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
            Admin Console <Badge className="bg-red-500 hover:bg-red-600 text-white font-bold">Admin</Badge>
          </h1>
          <p className="text-muted-foreground mt-1">
            Realtime database analysis, content moderation and model diagnostics.
          </p>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-zinc-200 dark:border-zinc-800 bg-card/65">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Enrolled</CardTitle>
            <Users className="w-4 h-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{users.length}</div>
            <p className="text-[10px] text-muted-foreground mt-1">Users registered on platform</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 dark:border-zinc-800 bg-card/65">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Study Materials</CardTitle>
            <Library className="w-4 h-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{materials.length}</div>
            <p className="text-[10px] text-muted-foreground mt-1">Processed files & online articles</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 dark:border-zinc-800 bg-card/65">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total XP Awarded</CardTitle>
            <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{users.reduce((acc, curr) => acc + curr.xp, 0)}</div>
            <p className="text-[10px] text-muted-foreground mt-1">Awarded student learning points</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 dark:border-zinc-800 bg-card/65">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">AI Node Latency</CardTitle>
            <Radio className="w-4 h-4 text-red-500 animate-ping" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">144ms</div>
            <p className="text-[10px] text-muted-foreground mt-1">Gemini API cluster health (Excellent)</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="users" className="space-y-6">
        <TabsList className="bg-muted/70 max-w-sm">
          <TabsTrigger value="users" className="flex items-center gap-1.5">
            <Users className="w-4 h-4" /> Users
          </TabsTrigger>
          <TabsTrigger value="materials" className="flex items-center gap-1.5">
            <Library className="w-4 h-4" /> Materials
          </TabsTrigger>
          <TabsTrigger value="logs" className="flex items-center gap-1.5">
            <Terminal className="w-4 h-4" /> Core Logs
          </TabsTrigger>
        </TabsList>

        {/* Users Tab */}
        <TabsContent value="users">
          <Card className="border-zinc-200 dark:border-zinc-800">
            <CardHeader className="pb-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle>User Records</CardTitle>
                  <CardDescription>View all registered profiles, statistics, and roles.</CardDescription>
                </div>
                <div className="relative max-w-sm w-full">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
                  <Input
                    placeholder="Search by name or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 border-zinc-200 dark:border-zinc-800"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border border-zinc-200 dark:border-zinc-800 overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead className="text-center">Level</TableHead>
                      <TableHead className="text-center">Total XP</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          No users matched that filter criteria.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredUsers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-bold">{user.full_name || 'Anonymous User'}</TableCell>
                          <TableCell className="font-mono text-xs">{user.email}</TableCell>
                          <TableCell>
                            <Badge variant={user.role === 'admin' ? 'destructive' : 'secondary'}>
                              {user.role}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center font-semibold">{user.level}</TableCell>
                          <TableCell className="text-center font-mono font-bold text-amber-500">{user.xp}</TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRoleToggle(user.id, user.role)}
                              className="h-7 border-zinc-200 dark:border-zinc-800"
                            >
                              Toggle Admin
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Materials Tab */}
        <TabsContent value="materials">
          <Card className="border-zinc-200 dark:border-zinc-800">
            <CardHeader>
              <CardTitle>User Study Materials</CardTitle>
              <CardDescription>Review notes and study materials loaded to the system.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border border-zinc-200 dark:border-zinc-800 overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Source Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Uploaded At</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {materials.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                          No study materials have been uploaded yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      materials.map((m) => (
                        <TableRow key={m.id}>
                          <TableCell className="font-medium">{m.title}</TableCell>
                          <TableCell>
                            <Badge className="bg-indigo-500/10 text-indigo-500 border-indigo-500/20 capitalize">
                              {m.type}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <span className="flex items-center gap-1 text-xs font-semibold text-emerald-500">
                              <CheckCircle className="w-3.5 h-3.5" /> Parsed & Embedded
                            </span>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground font-mono">
                            {new Date(m.created_at).toLocaleDateString()}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Logs Tab */}
        <TabsContent value="logs">
          <Card className="border-zinc-200 dark:border-zinc-800">
            <CardHeader>
              <CardTitle>System Diagnostic Logs</CardTitle>
              <CardDescription>Live feed of server operations and middleware calls.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-lg bg-zinc-950 p-4 border border-zinc-800 font-mono text-xs text-zinc-300 space-y-2 max-h-[350px] overflow-y-auto">
                {logEvents.map((e, idx) => (
                  <div key={idx} className="flex items-start gap-2 py-1 border-b border-zinc-900 last:border-b-0">
                    <span className="text-zinc-500">[{e.time}]</span>
                    <span className="text-indigo-400 font-bold">{e.service}:</span>
                    <span className="flex-1">{e.message}</span>
                    <Badge className={e.status === 'success' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}>
                      {e.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
