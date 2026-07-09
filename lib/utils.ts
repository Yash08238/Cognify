import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return 'CO'
  const cleanName = name.trim()
  if (!cleanName) return 'CO'
  const parts = cleanName.split(/\s+/)
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return cleanName.slice(0, 2).toUpperCase()
}

export function xpProgress(xp: number) {
  const level = Math.floor(xp / 1000) + 1
  const currentLevelXp = (level - 1) * 1000
  const nextLevelXp = level * 1000
  const progress = Math.min(Math.max(Math.round(((xp - currentLevelXp) / 1000) * 100), 0), 100)
  return { level, progress, nextLevelXp }
}

export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-emerald-500 bg-emerald-500/10'
  if (score >= 50) return 'text-amber-500 bg-amber-500/10'
  return 'text-rose-500 bg-rose-500/10'
}

export function formatDate(date: string | Date): string {
  const d = new Date(date)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function formatStudyTime(minutes: number): string {
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
}

export function formatRelativeTime(date: string | Date): string {
  const d = new Date(date)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)

  if (diffSec < 60) return 'just now'
  if (diffMin < 60) return `${diffMin}m ago`
  if (diffHour < 24) return `${diffHour}h ago`
  if (diffDay === 1) return 'yesterday'
  if (diffDay < 7) return `${diffDay}d ago`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export const EXAM_OPTIONS = [
  { value: 'JEE', label: 'IIT JEE (Engineering)' },
  { value: 'NEET', label: 'NEET (Medical)' },
  { value: 'UPSC', label: 'UPSC Civil Services' },
  { value: 'GATE', label: 'GATE (Graduate Aptitude Test)' },
  { value: 'CAT', label: 'CAT (Common Admission Test)' },
  { value: 'SSC', label: 'SSC CGL' },
  { value: 'Banking', label: 'Banking / IBPS PO' },
]

