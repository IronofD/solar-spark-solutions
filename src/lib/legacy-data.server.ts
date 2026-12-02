import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { CASE_STUDY_COLUMNS, type CaseStudy } from "@/lib/case-studies";

export async function readLegacyPublicCaseStudies(): Promise<CaseStudy[]> {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return [];

  const client = createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  const { data, error } = await client
    .from("case_studies")
    .select(CASE_STUDY_COLUMNS)
    .eq("published", true)
    .order("sort_order", { ascending: true });
  if (error) return [];
  return (data ?? []) as unknown as CaseStudy[];
}

export async function readLegacyAdminCaseStudies(): Promise<CaseStudy[]> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("case_studies")
    .select(CASE_STUDY_COLUMNS)
    .order("sort_order", { ascending: true });
  if (error) return [];
  return (data ?? []) as unknown as CaseStudy[];
}

export async function readLegacyInquiries() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("inquiries")
    .select("id, name, phone, email, location, service_type, monthly_bill, message, created_at, external_sync_status, external_sync_attempts, external_synced_at, external_sync_error")
    .order("created_at", { ascending: false });
  if (error) return [];
  return data ?? [];
}

export async function mirrorLegacyInquiry(row: Record<string, unknown>): Promise<boolean> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("inquiries").upsert(row as never, { onConflict: "id" });
    return !error;
  } catch {
    return false;
  }
}

export async function readLegacyPhoto(path: string) {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.storage.from("project-photos").download(path);
    if (error || !data) return null;
    return { bytes: new Uint8Array(await data.arrayBuffer()), contentType: data.type || "image/jpeg" };
  } catch {
    return null;
  }
}