import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { 
  BrainCircuit, Sparkles, BookOpen, 
  Award, Zap, ArrowRight, UploadCloud, 
  Code, Briefcase
} from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

export default async function LandingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const features = [
    {
      icon: <UploadCloud className="w-6 h-6 text-indigo-500" />,
      title: "Learning Hub",
      description: "Upload PDFs, textbook images, notes, or web articles. Our AI processes them and extracts structural concepts."
    },
    {
      icon: <BrainCircuit className="w-6 h-6 text-violet-500" />,
      title: "AI Tutor Chat",
      description: "Chat with a virtual professor that knows your study materials inside out. Ask clarifications in real time."
    },
    {
      icon: <Zap className="w-6 h-6 text-amber-500" />,
      title: "Quiz Generator",
      description: "Generate customized practice quizzes (MCQs, true/false, fill-in-the-blank) with comprehensive explanations."
    },
    {
      icon: <BookOpen className="w-6 h-6 text-emerald-500" />,
      title: "Exam Coach",
      description: "Get structured timelines, mock test schedules, and syllabus revision guides tailored to competitive exams."
    },
    {
      icon: <Briefcase className="w-6 h-6 text-pink-500" />,
      title: "Career Coach",
      description: "Analyze resumes, run skill gap reviews, and construct a targeted path toward landing top tech positions."
    },
    {
      icon: <UserCheck className="w-6 h-6 text-fuchsia-500" />,
      title: "Interview Simulator",
      description: "Practice answering behavioral and complex technical queries. Receive instantaneous AI grading feedback."
    },
    {
      icon: <Code className="w-6 h-6 text-cyan-500" />,
      title: "Project Lab",
      description: "Enter your current skills to generate build-ready project ideas complete with architectural plans."
    },
    {
      icon: <Award className="w-6 h-6 text-amber-500" />,
      title: "Portfolio Builder",
      description: "Compile your certificates, mock project repositories, and skill achievements into a public portfolio website."
    }
  ]

  const steps = [
    { number: "01", name: "Load Study Guides", text: "Upload documents, video lectures, or links. The AI creates custom summarization indices." },
    { number: "02", name: "Learn & Test", text: "Take dynamic practice tests, review spaced-repetition flashcards, and clear doubts with your tutor." },
    { number: "03", name: "Build & Practice", text: "Generate real-world code, evaluate your resume, and conduct simulated mock technical interviews." },
    { number: "04", name: "Get Hired", text: "Export your portfolio, review skill analytics, and apply to jobs with high confidence." }
  ]

  const faqs = [
    { q: "How does the AI generate quizzes and notes?", a: "Cognify processes text from uploaded PDFs, URLs, and YouTube transcripts. Our integrated Gemini provider scans the content to extract core summaries, flashcard review decks, and custom questions." },
    { q: "Is Cognify completely free to use?", a: "Yes, Cognify is fully buildable and operational using free tiers. By default, it operates on a pooled Google Gemini key. You can also hook up your own API key in Settings." },
    { q: "Can I prepare for competitive tests like UPSC, JEE, or GATE?", a: "Absolutely! The Exam Coach module is configured to design preparation schedules, mock test plans, and revision guides based on official test parameters." },
    { q: "How does the Resume Analyzer evaluate candidates?", a: "It compares your uploaded resume text against standard requirements for target roles (e.g., Frontend React Engineer), generating match percentages and identifying skill gaps." }
  ]

  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-x-hidden font-sans">
      {/* Background Gradient Accents */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-[20%] right-1/4 w-[400px] h-[400px] rounded-full bg-violet-500/5 blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-[10%] left-10 w-[600px] h-[600px] rounded-full bg-fuchsia-500/5 blur-[150px] pointer-events-none -z-10" />

      {/* Header / Nav */}
      <header className="sticky top-0 z-50 border-b border-zinc-200/50 dark:border-zinc-800/50 bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 shadow-md shadow-indigo-500/10">
              <BrainCircuit className="h-5 w-5 text-white animate-pulse" />
            </div>
            <span className="text-lg font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/75">
              Cognify
            </span>
          </Link>

          <div className="flex items-center gap-4">
            {user ? (
              <Link href="/dashboard" className={buttonVariants({ className: "bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white font-semibold" })}>
                Dashboard <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium hover:text-indigo-500 transition-colors">
                  Sign In
                </Link>
                <Link href="/signup" className={buttonVariants({ className: "bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white font-semibold shadow-md" })}>
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 md:py-32 text-center max-w-5xl mx-auto px-6 space-y-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 border border-indigo-500/20">
          <Sparkles className="w-3.5 h-3.5" /> Introducing Cognify SaaS
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
          Learn, Practice, Build.<br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500">
            Get Hired with AI.
          </span>
        </h1>

        <p className="text-muted-foreground text-lg md:text-xl max-w-3xl mx-auto leading-relaxed">
          An all-in-one AI learning ecosystem. Upload files, generate micro-courses, test your skills, practice mock interviews, and build portfolio projects.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          <Link href={user ? "/dashboard" : "/signup"} className={buttonVariants({ size: "lg", className: "w-full sm:w-auto bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white font-semibold shadow-xl shadow-indigo-500/15" })}>
            Start Learning Free <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
          <a href="#features" className={buttonVariants({ size: "lg", variant: "outline", className: "w-full sm:w-auto border-zinc-200 dark:border-zinc-800" })}>
            Explore Features
          </a>
        </div>

        {/* Hero Image / Screen Mockup */}
        <div className="relative pt-12">
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-10" />
          <div className="rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800/80 shadow-2xl shadow-indigo-500/5 max-w-4xl mx-auto bg-zinc-950 p-2">
            <div className="bg-zinc-900 rounded-lg p-6 text-left font-mono text-xs text-zinc-400 space-y-4">
              <div className="flex items-center gap-1.5 border-b border-zinc-800 pb-3">
                <div className="w-3 h-3 rounded-full bg-rose-500" />
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-[10px] text-zinc-600 ml-2">cognify-ai-agent.js</span>
              </div>
              <p className="text-indigo-400">&gt; cognify --generate-roadmap &quot;Full Stack React Architect&quot;</p>
              <p className="text-zinc-500">{"// Processing prompt with Gemini 1.5 Cluster..."}</p>
              <div className="text-emerald-400 space-y-1 pl-4 border-l-2 border-zinc-800">
                <p>✔ Step 1: Foundational Next.js Server Components architecture mapped.</p>
                <p>✔ Step 2: Database schemas generated (RLS policies, SQL indexing).</p>
                <p>✔ Step 3: Flashcard decks compiled for spaced-repetition review.</p>
              </div>
              <p className="text-zinc-300">&gt; Ready. Dashboard loaded with 14XP starting credits. 🔥</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Banner (Platform metrics) */}
      <section className="border-y border-zinc-200/60 dark:border-zinc-800/60 bg-muted/20 py-8">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-3xl font-extrabold text-indigo-500">100k+</div>
            <div className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mt-1">Notes Generated</div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-violet-500">5,000+</div>
            <div className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mt-1">Interviews Run</div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-amber-500">99.8%</div>
            <div className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mt-1">Success Rating</div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-emerald-500">$0.00</div>
            <div className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mt-1">Cost (Free Tier APIs)</div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 md:py-28 max-w-7xl mx-auto px-6 space-y-16">
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            An entire suite of learning tools.
          </h2>
          <p className="text-muted-foreground text-lg">
            No need to juggle multiple platforms. Cognify gives you everything in a centralized workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <Card key={i} className="border-zinc-200 dark:border-zinc-800 bg-card/40 hover:bg-card/80 transition-colors">
              <CardContent className="pt-6 space-y-4">
                <div className="w-12 h-12 rounded-xl bg-muted/60 flex items-center justify-center border border-zinc-200/50 dark:border-zinc-800/50">
                  {f.icon}
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-bold text-base">{f.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{f.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* How it Works (Timeline) */}
      <section className="py-20 md:py-28 bg-muted/30 border-y border-zinc-200/50 dark:border-zinc-800/50 relative">
        <div className="max-w-6xl mx-auto px-6 space-y-16">
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              A logical progression to success.
            </h2>
            <p className="text-muted-foreground">
              Follow our structured workflow to accelerate your learning goals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            {steps.map((s, idx) => (
              <div key={idx} className="space-y-4 relative">
                <div className="text-4xl font-black font-mono text-zinc-200 dark:text-zinc-800">{s.number}</div>
                <h3 className="font-bold text-lg">{s.name}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 md:py-28 max-w-6xl mx-auto px-6 space-y-16">
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Loved by students worldwide.
          </h2>
          <p className="text-muted-foreground">
            Hear from developers, engineering candidates, and students preparing for standard tests.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-zinc-200 dark:border-zinc-800 bg-card/30">
            <CardContent className="pt-6 space-y-4">
              <p className="text-sm italic text-muted-foreground leading-relaxed">
                &quot;The mock interview engine evaluates answers exactly like major recruiters. The resume feedback helped me align my keywords, and I landed my frontend role within a month!&quot;
              </p>
              <div>
                <div className="font-bold text-sm">Amara Okafor</div>
                <div className="text-[10px] text-indigo-500 uppercase font-bold mt-0.5">Software Engineer</div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-zinc-200 dark:border-zinc-800 bg-card/30">
            <CardContent className="pt-6 space-y-4">
              <p className="text-sm italic text-muted-foreground leading-relaxed">
                &quot;Preparing for competitive tests like UPSC used to feel overwhelming. The Exam Coach generated complete schedules based on hours-per-day, keeping my studies structured.&quot;
              </p>
              <div>
                <div className="font-bold text-sm">Rohan Mehta</div>
                <div className="text-[10px] text-violet-500 uppercase font-bold mt-0.5">Civil Services Aspirant</div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-zinc-200 dark:border-zinc-800 bg-card/30">
            <CardContent className="pt-6 space-y-4">
              <p className="text-sm italic text-muted-foreground leading-relaxed">
                &quot;Being able to generate clean code roadmaps and detailed project structures saved me hundreds of hours. This is easily the best study tool in the market.&quot;
              </p>
              <div>
                <div className="font-bold text-sm">Sarah Jenkins</div>
                <div className="text-[10px] text-fuchsia-500 uppercase font-bold mt-0.5">CS Undergrad</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="py-20 md:py-28 bg-muted/20 border-t border-zinc-200/50 dark:border-zinc-800/50 max-w-4xl mx-auto px-6 space-y-12 rounded-2xl my-10">
        <h2 className="text-3xl font-extrabold tracking-tight text-center">Frequently Asked Questions</h2>
        <Accordion className="w-full">
          {faqs.map((faq, idx) => (
            <AccordionItem key={idx} value={`item-${idx}`} className="border-zinc-200 dark:border-zinc-800">
              <AccordionTrigger className="font-semibold text-sm text-left hover:text-indigo-500">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-xs leading-relaxed">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* Call to Action (CTA) */}
      <section className="py-20 md:py-32 max-w-6xl mx-auto px-6 text-center">
        <div className="relative rounded-3xl overflow-hidden border border-indigo-500/20 bg-zinc-950 dark:bg-black p-12 space-y-8">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(99,102,241,0.1),transparent)]" />
          <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">Ready to master any subject?</h2>
          <p className="text-zinc-400 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Create a free account, upload your documents, and start preparing with your personal AI tutors and guides today.
          </p>
          <div className="flex justify-center">
            <Link href={user ? "/dashboard" : "/signup"} className={buttonVariants({ size: "lg", className: "bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white font-semibold shadow-xl shadow-indigo-500/10" })}>
              Get Started Now
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200/60 dark:border-zinc-800/60 bg-muted/10 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-violet-500">
              <BrainCircuit className="h-4.5 w-4.5 text-white" />
            </div>
            <span className="text-base font-bold text-zinc-950 dark:text-zinc-50">Cognify</span>
          </div>

          <div className="text-xs text-muted-foreground text-center md:text-left">
            &copy; {new Date().getFullYear()} Cognify. Dedicated to premium learning access. All rights reserved.
          </div>

          <div className="flex gap-4 text-xs text-muted-foreground font-semibold">
            <a href="#" className="hover:text-indigo-500 transition-colors">Privacy</a>
            <a href="#" className="hover:text-indigo-500 transition-colors">Terms</a>
            <a href="#" className="hover:text-indigo-500 transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
const UserCheck = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <polyline points="16 11 18 13 22 9" />
  </svg>
)
