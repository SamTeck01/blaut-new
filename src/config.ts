/** The wallet app needs Supabase for file storage. Without these keys only the public pages run. */
export const isAppConfigured = Boolean(
  import.meta.env.VITE_PUBLIC_SUPABASE_URL && import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
);
