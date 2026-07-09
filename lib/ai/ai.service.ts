// ============================================================
// AI Service — Singleton factory for AI provider
// ============================================================
import { GeminiProvider } from './gemini.provider'
import type { AIProvider } from './provider.interface'

let aiProvider: AIProvider | null = null

export function getAIProvider(): AIProvider {
  if (!aiProvider) {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is not set')
    }
    aiProvider = new GeminiProvider(apiKey)
  }
  return aiProvider
}

// Rate limiting (simple in-memory, Redis-ready)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

export function checkRateLimit(userId: string, limit = 20): boolean {
  const now = Date.now()
  const windowMs = 60 * 1000 // 1 minute window

  const entry = rateLimitMap.get(userId)

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(userId, { count: 1, resetAt: now + windowMs })
    return true
  }

  if (entry.count >= limit) {
    return false
  }

  entry.count++
  return true
}
