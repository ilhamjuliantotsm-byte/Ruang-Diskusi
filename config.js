// Isi dua nilai ini dari Supabase:
// Project Settings > Data API
const SUPABASE_URL = "https://vifoclfygabluhdsnvkb.supabase.co/rest/v1/";
const SUPABASE_ANON_KEY = "sb_publishable_UiZE8HYpwaTsYjB559QxxA_0mapFnd8";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);
