import React from 'react'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { BrainCircuit, Shield, LogOut, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { signOut } from '@/actions/auth.actions'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin') {
    // Redirect non-admins back to user dashboard
    redirect('/dashboard')
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Admin Sidebar */}
      <aside className="w-64 border-r border-zinc-200 dark:border-zinc-800 bg-zinc-950 text-white flex flex-col justify-between p-6">
        <div className="space-y-6">
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-red-600">
              <BrainCircuit className="h-4 w-4 text-white animate-pulse" />
            </div>
            <span className="text-lg font-bold tracking-tight">Cognify Admin</span>
          </Link>

          <div className="pt-4 space-y-1.5">
            <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold px-2 mb-2">Controls</div>
            <Link 
              href="/admin/dashboard" 
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium bg-red-950/20 text-red-400 border border-red-500/20"
            >
              <Shield className="w-4 h-4" /> Platform Dashboard
            </Link>
          </div>
        </div>

        <div className="space-y-3">
          <Link href="/dashboard" className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors text-xs">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Student Dashboard
          </Link>
          <div className="border-t border-zinc-800 pt-4 flex items-center justify-between">
            <span className="text-xs text-zinc-500">Security Clearance</span>
            <span className="text-[10px] font-bold text-red-500 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-full">Level 1</span>
          </div>
        </div>
      </aside>

      {/* Admin Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between px-6 bg-card/40 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-1 rounded bg-red-500/10 text-red-500 dark:text-red-400 font-bold border border-red-500/20">
              System Admin Node
            </span>
          </div>
          <div className="flex items-center gap-3">
            <form action={signOut}>
              <Button type="submit" variant="ghost" size="sm" className="text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-50">
                <LogOut className="w-4 h-4 mr-2" /> Log out
              </Button>
            </form>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-zinc-50/50 dark:bg-black/20 p-6">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
