'use client'

import { create } from 'zustand'
import type { QuizSession } from '@/types/app.types'

interface QuizState {
  activeSession: QuizSession | null
  startSession: (session: QuizSession) => void
  setAnswer: (questionId: string, answer: string) => void
  nextQuestion: () => void
  prevQuestion: () => void
  completeSession: () => void
  clearSession: () => void
}

export const useQuizStore = create<QuizState>()((set) => ({
  activeSession: null,
  startSession: (session) => set({ activeSession: session }),
  setAnswer: (questionId, answer) =>
    set((state) => {
      if (!state.activeSession) return state
      return {
        activeSession: {
          ...state.activeSession,
          answers: { ...state.activeSession.answers, [questionId]: answer },
          questions: state.activeSession.questions.map((q) =>
            q.id === questionId
              ? { ...q, userAnswer: answer, isCorrect: answer === q.correctAnswer }
              : q
          ),
        },
      }
    }),
  nextQuestion: () =>
    set((state) => {
      if (!state.activeSession) return state
      return {
        activeSession: {
          ...state.activeSession,
          currentIndex: Math.min(
            state.activeSession.currentIndex + 1,
            state.activeSession.questions.length - 1
          ),
        },
      }
    }),
  prevQuestion: () =>
    set((state) => {
      if (!state.activeSession) return state
      return {
        activeSession: {
          ...state.activeSession,
          currentIndex: Math.max(state.activeSession.currentIndex - 1, 0),
        },
      }
    }),
  completeSession: () =>
    set((state) => {
      if (!state.activeSession) return state
      return { activeSession: { ...state.activeSession, isCompleted: true } }
    }),
  clearSession: () => set({ activeSession: null }),
}))
