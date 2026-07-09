// ============================================================
// Gemini AI Provider Implementation
// Uses gemini-1.5-flash (free tier) via @google/generative-ai
// ============================================================
import { GoogleGenerativeAI } from '@google/generative-ai'
import type {
  AIProvider,
  NotesOptions,
  NotesResult,
  FlashcardItem,
  QuizOptions,
  QuizResult,
  Message,
  Roadmap,
  ExamPlan,
  SkillGapAnalysis,
  ResumeAnalysis,
  InterviewQuestion,
  InterviewFeedback,
  ProjectIdea,
} from './provider.interface'

function parseJSON<T>(text: string, fallback: T): T {
  try {
    // Extract JSON from markdown code blocks if present
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/)
    const jsonStr = jsonMatch ? jsonMatch[1] : text
    return JSON.parse(jsonStr.trim())
  } catch {
    console.error('Failed to parse AI JSON response:', text.substring(0, 200))
    return fallback
  }
}

export class GeminiProvider implements AIProvider {
  private client: GoogleGenerativeAI
  private modelName = 'gemini-1.5-flash'

  constructor(apiKey: string) {
    this.client = new GoogleGenerativeAI(apiKey)
  }

  private getModel() {
    return this.client.getGenerativeModel({ model: this.modelName })
  }

  async generateNotes(content: string, options: NotesOptions): Promise<NotesResult> {
    const model = this.getModel()
    const prompt = `You are an expert educator. Analyze this content and generate comprehensive study notes.

Content:
${content.substring(0, 8000)}

Generate a JSON response with this exact structure:
{
  "summary": "2-3 paragraph summary of the content",
  "keyConcepts": [{"term": "concept name", "definition": "clear definition"}],
  "importantPoints": ["point 1", "point 2"],
  "formulaSheet": "key formulas if applicable, otherwise null",
  "cheatSheet": "quick reference cheat sheet content",
  "fullNotes": "comprehensive detailed notes"
}

Style: ${options.style}
Topic: ${options.topic || 'General'}

Respond with valid JSON only, no markdown.`

    const result = await model.generateContent(prompt)
    const text = result.response.text()
    return parseJSON<NotesResult>(text, {
      summary: 'Notes generated successfully.',
      keyConcepts: [],
      importantPoints: [],
      fullNotes: text,
    })
  }

  async generateFlashcards(content: string, count: number, topic?: string): Promise<FlashcardItem[]> {
    const model = this.getModel()
    const prompt = `You are an expert educator. Create ${count} flashcards from this content.

Content:
${content.substring(0, 6000)}

Topic: ${topic || 'General'}

Generate a JSON array with this exact structure:
[
  {
    "front": "Question or term",
    "back": "Answer or definition",
    "hint": "optional hint",
    "difficulty": "easy|medium|hard"
  }
]

Make flashcards that promote active recall. Vary difficulty. Respond with valid JSON array only.`

    const result = await model.generateContent(prompt)
    const text = result.response.text()
    return parseJSON<FlashcardItem[]>(text, [])
  }

  async generateQuiz(content: string, options: QuizOptions): Promise<QuizResult> {
    const model = this.getModel()
    const prompt = `You are an expert educator. Create a quiz from this content.

Content:
${content.substring(0, 6000)}

Requirements:
- Questions: ${options.questionCount}
- Difficulty: ${options.difficulty}
- Types: ${options.types.join(', ')}
- Topic: ${options.topic || 'General'}

Generate a JSON response:
{
  "title": "Quiz title",
  "questions": [
    {
      "question": "Question text",
      "type": "mcq|true_false|fill_blank|subjective",
      "options": ["A", "B", "C", "D"] (only for mcq),
      "correctAnswer": "correct answer text",
      "explanation": "why this is correct"
    }
  ]
}

Respond with valid JSON only, no markdown.`

    const result = await model.generateContent(prompt)
    const text = result.response.text()
    return parseJSON<QuizResult>(text, { title: 'Quiz', questions: [] })
  }

  async chat(messages: Message[], systemContext?: string): Promise<string> {
    const model = this.getModel()

    const systemPrompt = `You are Cognify AI, an expert educational assistant. You help students learn effectively by explaining concepts clearly, providing examples, and answering questions thoroughly.
${systemContext ? `\nContext: ${systemContext}` : ''}

Be encouraging, clear, and educational. Format responses with markdown when helpful.`

    const chat = model.startChat({
      history: messages.slice(0, -1).map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }],
      })),
      generationConfig: { maxOutputTokens: 2048 },
    })

    const lastMessage = messages[messages.length - 1]
    const result = await chat.sendMessage(
      messages.length === 1
        ? `${systemPrompt}\n\nUser: ${lastMessage.content}`
        : lastMessage.content
    )
    return result.response.text()
  }

  async generateRoadmap(topic: string, level: string, goal?: string): Promise<Roadmap> {
    const model = this.getModel()
    const prompt = `Create a comprehensive learning roadmap.

Topic: ${topic}
Level: ${level}
Goal: ${goal || 'Master the topic'}

Generate a JSON roadmap:
{
  "title": "Roadmap title",
  "description": "What learner will achieve",
  "estimatedWeeks": 12,
  "nodes": [
    {
      "id": "1",
      "title": "Step title",
      "description": "What to learn",
      "type": "topic|project|resource",
      "duration": "1 week",
      "resources": ["resource 1", "resource 2"],
      "children": ["2", "3"]
    }
  ]
}

Create 8-15 nodes with logical progression. Respond with valid JSON only.`

    const result = await model.generateContent(prompt)
    const text = result.response.text()
    return parseJSON<Roadmap>(text, {
      title: `${topic} Roadmap`,
      description: 'Your personalized learning path',
      estimatedWeeks: 12,
      nodes: [],
    })
  }

  async generateExamPlan(
    examName: string,
    examDate: string,
    currentLevel: string,
    hoursPerDay: number
  ): Promise<ExamPlan> {
    const model = this.getModel()
    const prompt = `Create a comprehensive exam preparation plan.

Exam: ${examName}
Exam Date: ${examDate}
Current Level: ${currentLevel}
Study Hours Per Day: ${hoursPerDay}

Generate a JSON plan:
{
  "title": "Plan title",
  "totalWeeks": 12,
  "hoursPerDay": ${hoursPerDay},
  "phases": [
    {
      "name": "Foundation Phase",
      "weeks": 4,
      "topics": [
        {"name": "Topic", "hours": 20, "priority": "high|medium|low"}
      ]
    }
  ],
  "weeklySchedule": {
    "Monday": ["subject 1", "subject 2"],
    "Tuesday": ["subject 3"]
  },
  "mockTestSchedule": [
    {"week": 8, "type": "Full Mock Test"}
  ]
}

Respond with valid JSON only.`

    const result = await model.generateContent(prompt)
    const text = result.response.text()
    return parseJSON<ExamPlan>(text, {
      title: `${examName} Study Plan`,
      totalWeeks: 12,
      hoursPerDay,
      phases: [],
      weeklySchedule: {},
      mockTestSchedule: [],
    })
  }

  async analyzeSkillGap(
    currentSkills: Array<{ name: string; level: number }>,
    targetRole: string
  ): Promise<SkillGapAnalysis> {
    const model = this.getModel()
    const prompt = `Analyze skill gaps for this candidate.

Target Role: ${targetRole}
Current Skills: ${JSON.stringify(currentSkills)}

Generate a JSON skill gap analysis:
{
  "targetRole": "${targetRole}",
  "currentSkillsScore": 65,
  "requiredSkills": [
    {"skill": "React", "required": 80, "current": 60, "gap": 20}
  ],
  "prioritizedLearningPath": ["Learn X first", "Then learn Y"],
  "estimatedTimeToReady": "3-4 months",
  "recommendations": ["Recommendation 1", "Recommendation 2"]
}

Include all skills required for ${targetRole}. Respond with valid JSON only.`

    const result = await model.generateContent(prompt)
    const text = result.response.text()
    return parseJSON<SkillGapAnalysis>(text, {
      targetRole,
      currentSkillsScore: 0,
      requiredSkills: [],
      prioritizedLearningPath: [],
      estimatedTimeToReady: 'Unknown',
      recommendations: [],
    })
  }

  async analyzeResume(resumeText: string, targetRole?: string): Promise<ResumeAnalysis> {
    const model = this.getModel()
    const prompt = `Analyze this resume professionally.

Resume:
${resumeText.substring(0, 6000)}

Target Role: ${targetRole || 'Not specified'}

Generate a JSON analysis:
{
  "overallScore": 75,
  "atsScore": 70,
  "sections": {
    "summary": {"score": 80, "feedback": "..."},
    "experience": {"score": 75, "feedback": "..."},
    "skills": {"score": 70, "feedback": "..."},
    "education": {"score": 85, "feedback": "..."},
    "formatting": {"score": 90, "feedback": "..."}
  },
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "missingKeywords": ["keyword 1", "keyword 2"],
  "recommendations": "Overall recommendations paragraph"
}

Respond with valid JSON only.`

    const result = await model.generateContent(prompt)
    const text = result.response.text()
    return parseJSON<ResumeAnalysis>(text, {
      overallScore: 0,
      atsScore: 0,
      sections: {
        summary: { score: 0, feedback: '' },
        experience: { score: 0, feedback: '' },
        skills: { score: 0, feedback: '' },
        education: { score: 0, feedback: '' },
        formatting: { score: 0, feedback: '' },
      },
      strengths: [],
      improvements: [],
      missingKeywords: [],
      recommendations: '',
    })
  }

  async generateInterviewQuestions(
    role: string,
    type: 'technical' | 'hr' | 'behavioral',
    difficulty: 'easy' | 'medium' | 'hard',
    count: number
  ): Promise<InterviewQuestion[]> {
    const model = this.getModel()
    const prompt = `Generate ${count} ${type} interview questions.

Role: ${role}
Type: ${type}
Difficulty: ${difficulty}

Generate a JSON array:
[
  {
    "question": "Question text",
    "category": "Category name",
    "difficulty": "${difficulty}",
    "sampleAnswer": "A good sample answer",
    "followUpQuestions": ["follow-up 1", "follow-up 2"]
  }
]

Make questions realistic and relevant for ${role}. Respond with valid JSON array only.`

    const result = await model.generateContent(prompt)
    const text = result.response.text()
    return parseJSON<InterviewQuestion[]>(text, [])
  }

  async evaluateInterviewAnswer(
    question: string,
    answer: string,
    role: string
  ): Promise<InterviewFeedback> {
    const model = this.getModel()
    const prompt = `Evaluate this interview answer professionally.

Role: ${role}
Question: ${question}
Candidate Answer: ${answer}

Generate a JSON feedback:
{
  "score": 75,
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "detailedFeedback": "Detailed feedback paragraph",
  "suggestedAnswer": "A better model answer"
}

Be constructive and specific. Respond with valid JSON only.`

    const result = await model.generateContent(prompt)
    const text = result.response.text()
    return parseJSON<InterviewFeedback>(text, {
      score: 0,
      strengths: [],
      improvements: [],
      detailedFeedback: '',
      suggestedAnswer: '',
    })
  }

  async generateProjectIdea(
    skills: string[],
    level: 'beginner' | 'intermediate' | 'advanced',
    category?: string
  ): Promise<ProjectIdea> {
    const model = this.getModel()
    const prompt = `Generate a practical project idea.

Skills: ${skills.join(', ')}
Level: ${level}
Category: ${category || 'Any'}

Generate a JSON project:
{
  "title": "Project title",
  "description": "Project description",
  "difficulty": "${level}",
  "techStack": ["Tech 1", "Tech 2"],
  "features": ["Feature 1", "Feature 2"],
  "roadmap": [
    {"phase": "Phase 1", "tasks": ["task 1", "task 2"], "duration": "1 week"}
  ],
  "estimatedHours": 40,
  "learningOutcomes": ["outcome 1", "outcome 2"],
  "category": "Web Development"
}

Make it realistic and portfolio-worthy. Respond with valid JSON only.`

    const result = await model.generateContent(prompt)
    const text = result.response.text()
    return parseJSON<ProjectIdea>(text, {
      title: 'Project Idea',
      description: '',
      difficulty: level,
      techStack: skills,
      features: [],
      roadmap: [],
      estimatedHours: 40,
      learningOutcomes: [],
      category: category || 'General',
    })
  }
}
