import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/providers/theme-provider'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Cognify — Learn. Practice. Build. Get Hired.',
    template: '%s | Cognify',
  },
  description:
    'AI-powered learning ecosystem where you can learn any topic, generate notes, practice quizzes, chat with AI tutors, prepare for exams, and build your career.',
  keywords: [
    'AI learning platform',
    'online education',
    'exam preparation',
    'AI tutor',
    'flashcards',
    'quiz generator',
    'career coaching',
    'interview preparation',
  ],
  authors: [{ name: 'Cognify' }],
  creator: 'Cognify',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://cognify.app',
    title: 'Cognify — Learn. Practice. Build. Get Hired.',
    description:
      'AI-powered learning ecosystem. Learn, practice, and get hired faster with personalized AI assistance.',
    siteName: 'Cognify',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cognify — Learn. Practice. Build. Get Hired.',
    description: 'AI-powered learning ecosystem. Learn, practice, and get hired faster.',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider>
          <TooltipProvider>
            {children}
          </TooltipProvider>
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  )
}
