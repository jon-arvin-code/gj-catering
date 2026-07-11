import { createClient } from "@supabase/supabase-js";

// ---------------------------------------------------------------------------
// Auto-connect pattern (same as Gather & Board):
// Replace these two constants once you've created your Supabase project and
// run schema.sql (see README). Every visitor's browser will silently adopt
// these as its localStorage config on first load, so the whole site shares
// one database with zero manual "connect" steps for the business owner.
// The anon/publishable key is safe to ship client-side by design.
// ---------------------------------------------------------------------------
const BUILT_IN_URL = "https://YOUR-PROJECT-REF.supabase.co";
const BUILT_IN_ANON_KEY = "YOUR-SUPABASE-ANON-PUBLIC-KEY";

const LS_URL = "gj_supabase_url";
const LS_KEY = "gj_supabase_anon_key";

function ensureAutoConnect() {
  if (typeof window === "undefined") return;
  if (!localStorage.getItem(LS_URL) || !localStorage.getItem(LS_KEY)) {
    localStorage.setItem(LS_URL, BUILT_IN_URL);
    localStorage.setItem(LS_KEY, BUILT_IN_ANON_KEY);
  }
}
ensureAutoConnect();

export function getSupabaseConfig() {
  return {
    url: localStorage.getItem(LS_URL) || BUILT_IN_URL,
    key: localStorage.getItem(LS_KEY) || BUILT_IN_ANON_KEY,
  };
}

export function setSupabaseConfig(url, key) {
  localStorage.setItem(LS_URL, url);
  localStorage.setItem(LS_KEY, key);
  window.location.reload();
}

export function clearSupabaseConfig() {
  localStorage.removeItem(LS_URL);
  localStorage.removeItem(LS_KEY);
  window.location.reload();
}

let _client = null;
export function supabase() {
  const { url, key } = getSupabaseConfig();
  if (!url || !key || url.includes("YOUR-PROJECT-REF")) return null;
  if (!_client) _client = createClient(url, key);
  return _client;
}

export function isConnected() {
  const { url, key } = getSupabaseConfig();
  return Boolean(url && key && !url.includes("YOUR-PROJECT-REF"));
}

// ---------------------------------------------------------------------------
// Generic table sync helpers
// ---------------------------------------------------------------------------

export async function fetchTable(table, fallbackData = []) {
  const client = supabase();
  if (!client) return fallbackData;
  const { data, error } = await client.from(table).select("*").order("updated_at", { ascending: true });
  if (error) {
    console.error(`fetchTable(${table})`, error.message);
    return fallbackData;
  }
  return data && data.length ? data : fallbackData;
}

export async function upsertRow(table, row) {
  const client = supabase();
  if (!client) return { error: "not_connected" };
  const { error } = await client
    .from(table)
    .upsert({ ...row, updated_at: new Date().toISOString() }, { onConflict: "id" });
  if (error) console.error(`upsertRow(${table})`, error.message);
  return { error };
}

export async function deleteRow(table, id) {
  const client = supabase();
  if (!client) return { error: "not_connected" };
  const { error } = await client.from(table).delete().eq("id", id);
  if (error) console.error(`deleteRow(${table})`, error.message);
  return { error };
}

export async function insertBooking(booking) {
  const client = supabase();
  if (!client) return { error: "not_connected" };
  const { data, error } = await client.from("bookings").insert(booking).select().single();
  if (error) console.error("insertBooking", error.message);
  return { data, error };
}

// Debounce helper for autosync-as-you-type patterns (used by the Admin tab)
export function debounce(fn, wait = 750) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}
