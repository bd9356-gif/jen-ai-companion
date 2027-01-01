'use client'
// The signed-in Studio owner (StudioGate has already checked access). Returns undefined while loading.
// Signed out (for example on a new preview address): goes to the sign-in page, like the other Studio pages.
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function useStudioUser() {
  const [user, setUser] = useState(undefined)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const u = data?.session?.user || null
      if (!u) { window.location.href = '/login'; return }
      setUser(u)
    })
  }, [])
  return user
}
