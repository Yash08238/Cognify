'use client'

import { useEffect } from 'react'
import { useAuthStore } from '@/store/auth.store'
import type { Profile } from '@/types/database.types'

interface AuthHydratorProps {
  profile: Profile | null
  children: React.ReactNode
}

export function AuthHydrator({ profile, children }: AuthHydratorProps) {
  const setUser = useAuthStore((state) => state.setUser)

  useEffect(() => {
    setUser(profile)
  }, [profile, setUser])

  return <>{children}</>
}
