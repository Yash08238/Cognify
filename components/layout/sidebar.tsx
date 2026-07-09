'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/store/ui.store'
import { useAuthStore } from '@/store/auth.store'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { getInitials, xpProgress } from '@/lib/utils'
import {
  LayoutDashboard,
  BookOpen,
  Zap,
  Brain,
  MessageSquare,
  GraduationCap,
  Briefcase,
  Mic,
  Wrench,
  FolderKanban,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Flame,
  Star,
  Shield,
} from 'lucide-react'

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Learning Hub', href: '/learning', icon: BookOpen },
  { label: 'Flashcards', href: '/flashcards', icon: Zap },
  { label: 'Quiz Center', href: '/quiz', icon: Brain },
  { label: 'AI Tutor', href: '/tutor', icon: MessageSquare },
  { label: 'Exam Coach', href: '/exam', icon: GraduationCap },
  { label: 'Career Coach', href: '/career', icon: Briefcase },
  { label: 'Interview Simulator', href: '/interview', icon: Mic },
  { label: 'Project Lab', href: '/projects', icon: Wrench },
  { label: 'Portfolio', href: '/portfolio', icon: FolderKanban },
  { label: 'Analytics', href: '/analytics', icon: BarChart3 },
  { label: 'Settings', href: '/settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const { sidebarCollapsed, toggleSidebarCollapsed, sidebarOpen, setSidebarOpen } = useUIStore()
  const { user } = useAuthStore()

  const { level } = user ? xpProgress(user.xp) : { level: 1 }

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={cn(
          'fixed left-0 top-0 z-50 flex h-screen flex-col border-r border-border bg-card sidebar-transition',
          'lg:relative lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          sidebarCollapsed ? 'w-[72px]' : 'w-[260px]'
        )}
        animate={{ width: sidebarCollapsed ? 72 : 260 }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <AnimatePresence mode="wait">
            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
                className="flex items-center gap-2"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
                  C
                </div>
                <span className="text-lg font-bold gradient-text">Cognify</span>
              </motion.div>
            )}
          </AnimatePresence>

          {sidebarCollapsed && (
            <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
              C
            </div>
          )}

          {!sidebarCollapsed && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg"
              onClick={toggleSidebarCollapsed}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-2">
          <div className="space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
              const Icon = item.icon

              if (sidebarCollapsed) {
                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger>
                      <Link
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={cn(
                          'flex h-10 w-full items-center justify-center rounded-lg transition-all duration-150',
                          isActive
                            ? 'bg-primary text-primary-foreground shadow-sm'
                            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="font-medium">
                      {item.label}
                    </TooltipContent>
                  </Tooltip>
                )
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    'flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-all duration-150',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  )}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <motion.span
                    initial={false}
                    animate={{ opacity: 1 }}
                    className="truncate"
                  >
                    {item.label}
                  </motion.span>
                </Link>
              )
            })}

            {/* Admin link */}
            {user?.role === 'admin' && (
              <div className="mt-2 pt-2 border-t border-border">
                {sidebarCollapsed ? (
                  <Tooltip>
                    <TooltipTrigger>
                      <Link
                        href="/admin/dashboard"
                        className="flex h-10 w-full items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                      >
                        <Shield className="h-5 w-5" />
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="right">Admin Panel</TooltipContent>
                  </Tooltip>
                ) : (
                  <Link
                    href="/admin/dashboard"
                    className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  >
                    <Shield className="h-5 w-5 shrink-0" />
                    <span>Admin Panel</span>
                  </Link>
                )}
              </div>
            )}
          </div>
        </nav>

        {/* User section */}
        {user && (
          <div className="border-t border-border p-3">
            {sidebarCollapsed ? (
              <Tooltip>
                <TooltipTrigger>
                  <Link href="/settings" className="flex justify-center">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.avatar_url || ''} />
                      <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">
                        {getInitials(user.full_name || user.email)}
                      </AvatarFallback>
                    </Avatar>
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right">
                  <div>
                    <p className="font-medium">{user.full_name || 'User'}</p>
                    <p className="text-xs text-muted-foreground">Level {level}</p>
                  </div>
                </TooltipContent>
              </Tooltip>
            ) : (
              <Link href="/settings" className="flex items-center gap-3 rounded-lg p-2 hover:bg-accent transition-colors">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.avatar_url || ''} />
                  <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">
                    {getInitials(user.full_name || user.email)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user.full_name || 'User'}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                      <span className="text-xs text-muted-foreground">Lv.{level}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Flame className="h-3 w-3 text-orange-400" />
                      <span className="text-xs text-muted-foreground">{user.streak_count}d</span>
                    </div>
                  </div>
                </div>
              </Link>
            )}

            {/* Collapse button when expanded */}
            {!sidebarCollapsed && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-2 w-full justify-start gap-2 h-8 text-muted-foreground hover:text-foreground"
                onClick={toggleSidebarCollapsed}
              >
                <ChevronRight className="h-4 w-4" />
                <span className="text-xs">Collapse</span>
              </Button>
            )}
          </div>
        )}
      </motion.aside>
    </>
  )
}
