// Isi dua nilai ini dari Supabase:
// Project Settings > Data API
const SUPABASE_URL = "https://PROJECT-ID.supabase.co";
const SUPABASE_ANON_KEY = "GANTI_DENGAN_ANON_PUBLIC_KEY";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);
