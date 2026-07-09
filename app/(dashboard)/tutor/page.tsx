import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'AI Tutor' }
import { TutorClient } from '@/features/tutor/tutor-client'
export default function TutorPage() { return <TutorClient /> }
