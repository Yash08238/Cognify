'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { BrainCircuit, Sparkles, CheckCircle2 } from 'lucide-react'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative min-h-screen flex flex-col md:flex-row bg-background text-foreground overflow-hidden">
      {/* Visual / Branding Sidebar (Left Side) */}
      <div className="relative hidden md:flex md:w-1/2 bg-zinc-950 dark:bg-black p-12 flex-col justify-between overflow-hidden border-r border-zinc-800">
        {/* Decorative Grid and Gradients */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30" />
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-violet-500/10 blur-[120px]" />

        {/* Logo */}
        <div className="relative z-10">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/20">
              <BrainCircuit className="h-5.5 w-5.5 text-white animate-pulse" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
              Cognify
            </span>
          </Link>
        </div>

        {/* Dynamic Showcase Feature Carousel / Bulletpoints */}
        <div className="relative z-10 my-auto max-w-lg space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-4"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              Ultimate AI Learning Ecosystem
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight text-white leading-tight">
              Learn. Practice. Build.<br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400">
                Get Hired.
              </span>
            </h1>
            <p className="text-zinc-400 text-lg leading-relaxed">
              Supercharge your career prep, exam prep, and daily learning with our state-of-the-art AI agents.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="space-y-4"
          >
            {[
              'Generate personalized roadmaps & practice flashcards',
              'Take interactive custom quizzes with detailed evaluations',
              'Prepare with dedicated exam planners & mock interviews',
              'Build your portfolio & generate real-world projects'
            ].map((text, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="mt-1 flex-shrink-0 w-5 h-5 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                </div>
                <span className="text-zinc-300 text-sm font-medium">{text}</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-zinc-500 text-xs flex justify-between">
          <span>&copy; {new Date().getFullYear()} Cognify. All rights reserved.</span>
          <div className="space-x-4">
            <a href="#" className="hover:text-zinc-300 transition-colors">Privacy</a>
            <a href="#" className="hover:text-zinc-300 transition-colors">Terms</a>
          </div>
        </div>
      </div>

      {/* Main Content Area (Right Side) */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 md:p-12 relative">
        <div className="md:hidden absolute top-6 left-6 z-10">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-violet-500">
              <BrainCircuit className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/60">
              Cognify
            </span>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          {children}
        </motion.div>
      </div>
    </div>
  )
}
