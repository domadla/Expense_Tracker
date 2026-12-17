import { createClient } from '@supabase/supabase-js'

function configureSupabase() {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim()
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  if (!url && !key) return { client: null }
  if (url && key) {
    try {
      return { client: createClient(url, key) }
    } catch {
      // Show the setup error on the login screen.
    }
  }
  return { client: null, error: 'Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your environment, then restart Vite.' }
}

export const { client: supabase, error: configurationError } = configureSupabase()
