export function supabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function dataLayerMode(): "local-demo" | "supabase-ready" {
  return supabaseConfigured() ? "supabase-ready" : "local-demo";
}
