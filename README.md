# Cognify — AI-Powered Learning Ecosystem

> **Tagline:** Learn. Practice. Build. Get Hired.
> **Mission:** Create a complete, production-ready full-stack AI learning ecosystem where students can learn any topic, upload materials, generate notes/quizzes/flashcards, practice mock interviews, analyze resumes, and prepare for competitive exams — all from a single unified workspace.

---

## 🚀 Key Features

1. **Learning Hub:** Upload PDFs, docx files, or web URLs to extract text and generate AI notes.
2. **AI Tutor:** Contextualized real-time chat powered by Gemini to ask clarifications.
3. **Flashcards:** Spaced-repetition card decks generated instantly from your uploads.
4. **Quiz Center:** Practice interactive MCQs, true/false, or subjective tests with AI grading.
5. **Exam Coach:** Customized schedules, mock test plans, and study trackers for JEE, NEET, UPSC, GATE, CAT, etc.
6. **Career Coach:** Resume analyzer, automated ATS matching score, and skill gap reviews.
7. **Interview Simulator:** Live mock technical, behavioral, or HR chats with immediate scorecards.
8. **Project Lab:** Generate build-ready project architectural blueprints based on your skills.
9. **Portfolio Builder:** Compile your verified achievements, public profiles, and projects into a resume site.
10. **Analytics Dashboard:** Graphical breakdowns of study time, daily XP progress, and streaks.

---

## 🛠️ Technology Stack (Free Tier Integration)

- **Frontend:** Next.js 16 (App Router), React 19, Tailwind CSS 4, Framer Motion
- **Database & Authentication:** Supabase (PostgreSQL with Row Level Security & JWT Auth)
- **AI Core:** Google Gemini 1.5 Flash (Free API cluster from Google AI Studio)
- **Charts:** Recharts
- **Deployment:** Vercel

---

## ⚙️ Project Setup Guide

### 1. Prerequisites
Ensure you have the latest versions of **Node.js** (v18+) and **npm** installed.

### 2. Environment Variables Configuration
Clone the template env file:
```bash
cp .env.example .env
```
Populate the variables:
- **`NEXT_PUBLIC_SUPABASE_URL`** & **`NEXT_PUBLIC_SUPABASE_ANON_KEY`**: Obtain from your Supabase Dashboard -> Project Settings -> API.
- **`GEMINI_API_KEY`**: Obtain a free API key from [Google AI Studio](https://aistudio.google.com/).

### 3. Database Schema Setup
Execute the following migrations in your Supabase SQL Editor in order:
1. Run **`supabase/migrations/001_initial_schema.sql`** to create tables and relations.
2. Run **`supabase/migrations/002_rls_policies.sql`** to enable Row Level Security (RLS) security models.
3. Run **`supabase/migrations/003_functions_and_triggers.sql`** to deploy XP functions and user triggers.

### 4. Installation & Local Development
Install dependencies:
```bash
npm install
```
Start the local development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

### 5. Production Build
Verify that the application builds correctly:
```bash
npm run build
```

---

## 🛡️ Security Best Practices
- **Row Level Security (RLS):** Enabled on every database table. Users can only query or update their own data.
- **Server Verification:** Supabase user authentication verified on all API endpoints.
- **Secure Key Storage:** Poled Gemini API keys are never stored in plain text or client-side context unless explicitly configured in Settings.

---

## 📄 License
This project is open-source and available under the MIT License.
