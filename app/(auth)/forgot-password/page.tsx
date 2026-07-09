'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Mail, Loader2, ArrowLeft, CheckCircle } from 'lucide-react'
import { forgotPassword } from '@/actions/auth.actions'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'

export default function ForgotPasswordPage() {
  const [isPending, startTransition] = useTransition()
  const [isSent, setIsSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const email = formData.get('email') as string

    if (!email) {
      toast.error('Email is required')
      return
    }

    startTransition(async () => {
      const res = await forgotPassword(formData)
      if (res && res.error) {
        toast.error(res.error)
      } else if (res && res.success) {
        toast.success(res.message)
        setIsSent(true)
      }
    })
  }

  return (
    <Card className="border-zinc-200 dark:border-zinc-800 shadow-xl bg-card/60 backdrop-blur-md">
      <CardHeader className="space-y-1">
        <div className="flex items-center gap-2">
          <Link href="/login" className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <CardTitle className="text-2xl font-bold tracking-tight">Reset password</CardTitle>
        </div>
        <CardDescription>
          {!isSent 
            ? 'Enter your email address and we will send you a verification link to reset your password.'
            : 'Check your email inbox for instructions.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isSent ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  className="pl-10 border-zinc-200 dark:border-zinc-800"
                  disabled={isPending}
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white font-medium shadow-md shadow-indigo-500/10"
              disabled={isPending}
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Sending link...
                </span>
              ) : (
                'Send Reset Link'
              )}
            </Button>
          </form>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-6 text-center space-y-4"
          >
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-emerald-500" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-zinc-950 dark:text-zinc-50">Reset link sent!</h3>
              <p className="text-sm text-zinc-500">
                We&apos;ve sent a password reset link to your email address. Check your inbox and follow the steps to complete.
              </p>
            </div>
            <Button variant="outline" className="mt-4" onClick={() => setIsSent(false)}>
              Try a different email
            </Button>
          </motion.div>
        )}
      </CardContent>
      <CardFooter className="flex flex-col space-y-2 text-center text-sm text-zinc-500">
        <Link href="/login" className="text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 font-medium transition-colors inline-flex items-center gap-1.5">
          Back to sign in
        </Link>
      </CardFooter>
    </Card>
  )
}
