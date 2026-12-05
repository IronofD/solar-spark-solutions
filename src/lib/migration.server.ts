import { requireClerkAdmin } from "./clerk.server";

function valueOr<T>(value: unknown, fallback: T): T {
  return value == null ? fallback : (value as T);
}

function photoPath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const match = value.match(/^\/api\/public\/photo\/([a-f0-9-]+\.(?:jpg|jpeg|png|webp|avif))$/i);
  return match?.[1] ?? null;
}

export async function migrateLegacyRecords() {
  const { db } = await requireClerkAdmin();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const [caseStudiesResult, inquiriesResult] = await Promise.all([
    supabaseAdmin.from("case_studies").select("*").order("sort_order", { ascending: true }),
    supabaseAdmin.from("inquiries").select("*").order("created_at", { ascending: true }),
  ]);
  if (caseStudiesResult.error) throw new Error("Existing project records could not be read.");
  if (inquiriesResult.error) throw new Error("Existing inquiry records could not be read.");

  let photoFilesCopied = 0;
  for (const study of caseStudiesResult.data ?? []) {
    for (const imageUrl of [study.before_image_url, study.after_image_url]) {
      const path = photoPath(imageUrl);
      if (!path) continue;
      const { data: image, error } = await supabaseAdmin.storage.from("project-photos").download(path);
      if (error || !image) throw new Error("An existing project photo could not be copied; no old files were removed.");
      if (image.size > 20 * 1024 * 1024) throw new Error("An existing project photo is too large to move safely.");
      const bytes = new Uint8Array(await image.arrayBuffer());
      const result = await db.run(
        "INSERT OR IGNORE INTO photo_files (path, content_type, data, byte_length) VALUES (?, ?, ?, ?)",
        path,
        image.type || "image/jpeg",
        bytes,
        bytes.byteLength,
      );
      photoFilesCopied += Number(result.rowsAffected ?? 0);
    }

    await db.run(
      `INSERT OR IGNORE INTO case_studies (
        id, title, location, customer_type, system_size, savings, bill_before, bill_after,
        description, highlights, before_image_url, after_image_url, sort_order, published, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      study.id,
      study.title,
      valueOr(study.location, ""),
      valueOr(study.customer_type, "home"),
      valueOr(study.system_size, ""),
      valueOr(study.savings, ""),
      valueOr(study.bill_before, ""),
      valueOr(study.bill_after, ""),
      valueOr(study.description, ""),
      JSON.stringify(Array.isArray(study.highlights) ? study.highlights : []),
      valueOr(study.before_image_url, ""),
      valueOr(study.after_image_url, ""),
      Number(study.sort_order ?? 0),
      study.published === false ? 0 : 1,
      valueOr(study.created_at, new Date().toISOString()),
      valueOr(study.updated_at, new Date().toISOString()),
    );
  }

  for (const inquiry of inquiriesResult.data ?? []) {
    await db.run(
      `INSERT OR IGNORE INTO inquiries (
        id, name, phone, email, location, service_type, monthly_bill, message, created_at,
        external_sync_status, external_sync_attempts, external_synced_at, external_sync_error
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      inquiry.id,
      inquiry.name,
      inquiry.phone ?? null,
      inquiry.email ?? null,
      inquiry.location ?? null,
      inquiry.service_type ?? null,
      inquiry.monthly_bill ?? null,
      inquiry.message ?? null,
      valueOr(inquiry.created_at, new Date().toISOString()),
      valueOr(inquiry.external_sync_status, "unknown"),
      Number(inquiry.external_sync_attempts ?? 0),
      inquiry.external_synced_at ?? null,
      inquiry.external_sync_error ?? null,
    );
  }

  const [caseCount, inquiryCount, photoCount] = await Promise.all([
    db.get("SELECT COUNT(*) AS count FROM case_studies"),
    db.get("SELECT COUNT(*) AS count FROM inquiries"),
    db.get("SELECT COUNT(*) AS count FROM photo_files"),
  ]);

  return {
    caseStudies: Number(caseCount?.count ?? 0),
    inquiries: Number(inquiryCount?.count ?? 0),
    photoFiles: Number(photoCount?.count ?? 0),
    photoFilesCopied,
  };
}