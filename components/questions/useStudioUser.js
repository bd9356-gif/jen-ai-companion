'use client'
// The signed-in Studio owner (StudioGate has already checked access). Returns undefined while loading.
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function useStudioUser() {
  const [user, setUser] = useState(undefined)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data?.session?.user || null))
  }, [])
  return user
}
