import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://qilawtiqvvhopowwzxoe.supabase.co'; // Replace with your Supabase project URL
const supabaseAnonKey = 'sb_publishable_kxbZvsO5Gj9fSz4qWcyOgg_e84dhXkm'; // Replace with your Supabase anon key

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
