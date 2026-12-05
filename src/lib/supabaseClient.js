import { createClient } from '@supabase/supabase-js';
import { requirePublicEnv } from './environment.js';

const supabaseUrl = requirePublicEnv(import.meta.env.VITE_SUPABASE_URL, 'VITE_SUPABASE_URL');
const supabaseAnonKey = requirePublicEnv(import.meta.env.VITE_SUPABASE_ANON_KEY, 'VITE_SUPABASE_ANON_KEY');

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
