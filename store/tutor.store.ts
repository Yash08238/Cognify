'use client'

import { create } from 'zustand'
import type { ChatMessage } from '@/types/app.types'

interface TutorState {
  messages: ChatMessage[]
  isLoading: boolean
  sessionContext: string
  addMessage: (message: ChatMessage) => void
  setMessages: (messages: ChatMessage[]) => void
  setLoading: (loading: boolean) => void
  setContext: (context: string) => void
  clearChat: () => void
  updateLastMessage: (content: string) => void
}

export const useTutorStore = create<TutorState>()((set) => ({
  messages: [],
  isLoading: false,
  sessionContext: '',
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setMessages: (messages) => set({ messages }),
  setLoading: (isLoading) => set({ isLoading }),
  setContext: (sessionContext) => set({ sessionContext }),
  clearChat: () => set({ messages: [], sessionContext: '' }),
  updateLastMessage: (content) =>
    set((state) => ({
      messages: state.messages.map((m, i) =>
        i === state.messages.length - 1 ? { ...m, content, isLoading: false } : m
      ),
    })),
}))
