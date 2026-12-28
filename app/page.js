'use client'
// recipe.mycompanionapps.com — opens the MyRecipe web app (December 28, 2026).
// Signed in → MyKitchen. Signed out → Sign In (which then goes to MyKitchen).
// (July 4 – December 28 this page redirected to mycompanionapps.com/myrecipe.)
import { useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

export default function Home() {
  useEffect(() => {
    supabase.auth.getSession()
      .then(({ data: { session } }) => window.location.replace(session ? '/kitchen' : '/login'))
      .catch(() => window.location.replace('/login'))
  }, [])
  return <div className="min-h-screen bg-gray-50" />
}
