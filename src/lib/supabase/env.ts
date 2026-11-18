export interface SupabaseEnv {
  url: string;
  anonKey: string;
}

/** Public Supabase settings (the anon key is safe in the browser; Row Level Security protects data). */
export function supabaseEnv(): SupabaseEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && anonKey ? { url, anonKey } : null;
}
