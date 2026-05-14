import { createClient } from '@supabase/supabase-js'

let supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Provide a valid dummy URL if it's the placeholder so the app doesn't crash on load
if (!supabaseUrl || !supabaseUrl.startsWith('http')) {
  console.warn('⚠️ Supabase not configured in client/.env')
  supabaseUrl = 'https://dummy-project.supabase.co'
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey || 'dummy-key')
