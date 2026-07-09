'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDate, formatStudyTime, getInitials, xpProgress, formatRelativeTime, cn } from '@/lib/utils'
import type { Profile, LearningMaterial, AnalyticsRecord } from '@/types/database.types'
import {
  BookOpen, Brain, Zap, Star, Flame, Trophy, Target, Clock,
  TrendingUp, ArrowRight, ChevronRight, Sparkles
} from 'lucide-react'

interface DashboardClientProps {
  profile: Profile | null
  analytics: AnalyticsRecord[]
  recentMaterials: LearningMaterial[]
  recentQuizzes: Array<{ score: number; total_questions: number; created_at: string; quizzes: { title: string; topic: string | null } | null }>
  notifications: Array<{ id: string; title: string; message: string; type: string; created_at: string }>
}

const featureCards = [
  { label: 'Learning Hub', href: '/learning', icon: BookOpen, color: 'from-blue-500/20 to-blue-600/5', iconColor: 'text-blue-400', desc: 'Upload & generate notes' },
  { label: 'Quiz Center', href: '/quiz', icon: Brain, color: 'from-purple-500/20 to-purple-600/5', iconColor: 'text-purple-400', desc: 'Test your knowledge' },
  { label: 'Flashcards', href: '/flashcards', icon: Zap, color: 'from-amber-500/20 to-amber-600/5', iconColor: 'text-amber-400', desc: 'Active recall practice' },
  { label: 'AI Tutor', href: '/tutor', icon: Sparkles, color: 'from-emerald-500/20 to-emerald-600/5', iconColor: 'text-emerald-400', desc: 'Chat with AI tutor' },
]

export function DashboardClient({ profile, analytics, recentMaterials, recentQuizzes, notifications }: DashboardClientProps) {
  if (!profile) return null

  const { level, progress: xpProg, nextLevelXp } = xpProgress(profile.xp)
  const totalStudyTime = analytics.reduce((sum, a) => sum + a.study_time_minutes, 0)
  const totalQuizzes = analytics.reduce((sum, a) => sum + a.quizzes_taken, 0)
  const avgScore = recentQuizzes.length > 0
    ? Math.round(recentQuizzes.reduce((sum, q) => sum + (q.score / Math.max(q.total_questions, 1)) * 100, 0) / recentQuizzes.length)
    : 0

  // Prepare chart data (last 7 days)
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    const dateStr = date.toISOString().split('T')[0]
    const record = analytics.find(a => a.date === dateStr)
    return {
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      studyTime: Math.round((record?.study_time_minutes || 0) / 60 * 10) / 10,
      xp: record?.xp_earned || 0,
    }
  })

  return (
    <div className="space-y-6 stagger-children">
      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/20 via-primary/10 to-background border border-primary/20 p-6"
      >
        <div className="absolute inset-0 bg-grid-white/5 [mask-image:linear-gradient(0deg,transparent,rgba(255,255,255,0.1))]" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {profile.full_name?.split(' ')[0] || 'Learner'}! 👋
            </h2>
            <p className="mt-1 text-muted-foreground">
              {profile.streak_count > 0
                ? `You're on a ${profile.streak_count}-day streak! Keep it going! 🔥`
                : "Start learning today to build your streak!"}
            </p>

            {/* XP Progress */}
            <div className="mt-4 max-w-xs">
              <div className="flex items-center justify-between text-sm mb-1.5">
                <div className="flex items-center gap-1.5">
                  <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                  <span className="font-semibold">Level {level}</span>
                </div>
                <span className="text-muted-foreground">{profile.xp.toLocaleString()} / {nextLevelXp.toLocaleString()} XP</span>
              </div>
              <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                <motion.div
                  className="h-full xp-bar rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${xpProg}%` }}
                  transition={{ duration: 1, delay: 0.3 }}
                />
              </div>
            </div>
          </div>

          <div className="hidden sm:flex flex-col items-end gap-2">
            <Avatar className="h-16 w-16 border-2 border-primary/30">
              <AvatarImage src={profile.avatar_url || ''} />
              <AvatarFallback className="bg-primary/20 text-primary text-xl font-bold">
                {getInitials(profile.full_name || profile.email)}
              </AvatarFallback>
            </Avatar>
            <Badge variant="outline" className="gap-1 border-primary/30">
              <Flame className="h-3 w-3 text-orange-400" />
              {profile.streak_count}d streak
            </Badge>
          </div>
        </div>
      </motion.div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total XP', value: profile.xp.toLocaleString(), icon: Star, color: 'text-amber-400', bg: 'bg-amber-400/10' },
          { label: 'Study Time', value: formatStudyTime(totalStudyTime), icon: Clock, color: 'text-blue-400', bg: 'bg-blue-400/10' },
          { label: 'Quizzes Done', value: totalQuizzes.toString(), icon: Brain, color: 'text-purple-400', bg: 'bg-purple-400/10' },
          { label: 'Avg. Score', value: `${avgScore}%`, icon: Trophy, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
          >
            <Card className="card-hover">
              <CardContent className="p-4">
                <div className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${stat.bg} mb-3`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-0.5">{stat.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {featureCards.map((card, i) => (
          <motion.div
            key={card.href}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 + i * 0.05 }}
          >
            <Link href={card.href}>
              <Card className={`card-hover cursor-pointer bg-gradient-to-br ${card.color} border-border/50 h-full`}>
                <CardContent className="p-4">
                  <card.icon className={`h-6 w-6 ${card.iconColor} mb-2`} />
                  <p className="font-semibold text-sm">{card.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{card.desc}</p>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Charts + Activity */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Study time chart */}
        <Card className="lg:col-span-3">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Study Activity</CardTitle>
                <CardDescription>Hours studied per day (last 7 days)</CardDescription>
              </div>
              <Badge variant="outline" className="gap-1">
                <TrendingUp className="h-3 w-3 text-emerald-400" />
                This week
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                <defs>
                  <linearGradient id="studyGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip
                  contentStyle={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown) => [`${value}h`, 'Study Time']}
                />
                <Area
                  type="monotone"
                  dataKey="studyTime"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  fill="url(#studyGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent activity */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Recent Materials</CardTitle>
            <CardDescription>Your latest uploads</CardDescription>
          </CardHeader>
          <CardContent>
            {recentMaterials.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <BookOpen className="h-10 w-10 text-muted-foreground/40 mb-3" />
                <p className="text-sm text-muted-foreground">No materials yet</p>
                <Link
                  href="/learning"
                  className={cn(buttonVariants({ variant: 'outline', size: 'sm', className: 'mt-3' }))}
                >
                  Upload your first material
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentMaterials.map((material) => (
                  <div key={material.id} className="flex items-center gap-3 rounded-lg border border-border p-2.5 hover:bg-accent/50 transition-colors">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10">
                      <BookOpen className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{material.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatRelativeTime(material.created_at)}
                      </p>
                    </div>
                    <Badge variant="secondary" className="text-xs shrink-0">
                      {material.type.toUpperCase()}
                    </Badge>
                  </div>
                ))}
                <Link
                  href="/learning"
                  className={cn(buttonVariants({ variant: 'ghost', size: 'sm', className: 'w-full gap-1 mt-1' }))}
                >
                  View all <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Notifications */}
      {notifications.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {notifications.map((n) => (
                <div key={n.id} className="flex items-start gap-3 rounded-lg border border-border p-3">
                  <div className="h-2 w-2 rounded-full bg-primary mt-1.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium">{n.title}</p>
                    <p className="text-xs text-muted-foreground">{n.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
