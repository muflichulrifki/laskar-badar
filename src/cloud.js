// Koneksi ke Supabase (login orang tua + penyimpanan progres).
// Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di pengaturan hosting (lihat README).
// Tanpa keduanya, game tetap jalan dalam "mode perangkat" (progres di browser saja).
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const hasCloud = Boolean(url && key);
export const supabase = hasCloud
  ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null;
