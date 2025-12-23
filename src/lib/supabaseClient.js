import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if Supabase credentials are configured
const isSupabaseConfigured = supabaseUrl && supabaseAnonKey &&
    supabaseUrl !== 'https://tfnmvmpaeqghcygxjifq.supabase.co' &&
    supabaseAnonKey !== 'your-anon-key-here';

// Create Supabase client only if configured, otherwise use null
export const supabase = isSupabaseConfigured
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

export const isUsingSupabase = isSupabaseConfigured;
