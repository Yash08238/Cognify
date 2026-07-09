'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { formatStudyTime, getScoreColor, formatDate } from '@/lib/utils'
import { BarChart3, Clock, Brain, Star, TrendingUp, Zap } from 'lucide-react'

interface AnalyticsClientProps {
  analytics: Array<{
    id: string
    date: string
    study_time_minutes: number
    quizzes_taken: number
    flashcards_reviewed: number
    ai_interactions: number
    xp_earned: number
  }>
  quizAttempts: Array<{
    id: string
    score: number
    total_questions: number
    created_at: string
    quizzes: { title: string; topic: string | null } | null
  }>
  xpLogs: Array<{ id: string; amount: number; source: string; description: string | null; created_at: string }>
}

export function AnalyticsClient({ analytics, quizAttempts, xpLogs }: AnalyticsClientProps) {
  const totalStudyTime = analytics.reduce((s, a) => s + a.study_time_minutes, 0)
  const totalQuizzes = analytics.reduce((s, a) => s + a.quizzes_taken, 0)
  const totalFlashcards = analytics.reduce((s, a) => s + a.flashcards_reviewed, 0)
  const totalXp = xpLogs.reduce((s, x) => s + x.amount, 0)

  const avgScore = quizAttempts.length > 0
    ? Math.round(quizAttempts.reduce((s, q) => s + (q.score / Math.max(q.total_questions, 1)) * 100, 0) / quizAttempts.length)
    : 0

  // Prepare 30-day chart data
  const chartData = Array.from({ length: 14 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (13 - i))
    const dateStr = date.toISOString().split('T')[0]
    const record = analytics.find(a => a.date === dateStr)
    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      studyTime: Math.round((record?.study_time_minutes || 0) / 60 * 10) / 10,
      xp: record?.xp_earned || 0,
      quizzes: record?.quizzes_taken || 0,
      flashcards: record?.flashcards_reviewed || 0,
    }
  })

  const quizScoreData = quizAttempts.slice(0, 10).reverse().map((q, i) => ({
    name: `Quiz ${i + 1}`,
    score: Math.round((q.score / Math.max(q.total_questions, 1)) * 100),
    topic: q.quizzes?.topic || 'General',
  }))

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Analytics Dashboard</h2>
        <p className="text-sm text-muted-foreground">Track your learning progress and performance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Study Time', value: formatStudyTime(totalStudyTime), icon: Clock, color: 'text-blue-400', bg: 'bg-blue-400/10' },
          { label: 'Quizzes Taken', value: totalQuizzes.toString(), icon: Brain, color: 'text-purple-400', bg: 'bg-purple-400/10' },
          { label: 'Avg Quiz Score', value: `${avgScore}%`, icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
          { label: 'Total XP Earned', value: totalXp.toLocaleString(), icon: Star, color: 'text-amber-400', bg: 'bg-amber-400/10' },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${stat.bg} mb-3`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-sm text-muted-foreground mt-0.5">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Study Time (Last 14 Days)</CardTitle>
            <CardDescription>Hours per day</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                <defs>
                  <linearGradient id="timeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="studyTime" stroke="hsl(var(--primary))" fill="url(#timeGrad)" strokeWidth={2} name="Hours" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">XP Earned (Last 14 Days)</CardTitle>
            <CardDescription>Experience points per day</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="xp" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="XP" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Quiz performance */}
      {quizScoreData.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Quiz Performance</CardTitle>
            <CardDescription>Score percentage for last 10 quizzes</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={quizScoreData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} formatter={(v: unknown) => [`${v}%`, 'Score']} />
                <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: 'hsl(var(--primary))', r: 4 }} name="Score" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* XP History */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Recent XP Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {xpLogs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No XP earned yet. Start learning!</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {xpLogs.slice(0, 15).map(log => (
                <div key={log.id} className="flex items-center gap-3 rounded-lg border border-border px-3 py-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400/10">
                    <Star className="h-3.5 w-3.5 text-amber-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{log.description || log.source}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(log.created_at)}</p>
                  </div>
                  <Badge className="bg-amber-400/10 text-amber-400 text-xs">+{log.amount} XP</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
