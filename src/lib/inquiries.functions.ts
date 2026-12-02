import { createServerFn } from "@tanstack/react-start";
import { requireClerkAdmin } from "./clerk.server";
import { inquirySchema, saveInquiry } from "./inquiries.server";
import { readLegacyInquiries } from "./legacy-data.server";

export const submitInquiry = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => inquirySchema.parse(data))
  .handler(async ({ data }) => saveInquiry(data));

export const listAdminInquiries = createServerFn({ method: "GET" }).handler(async () => {
  const { db } = await requireClerkAdmin();
  const [tursoRows, legacyRows] = await Promise.all([db.all(
    `SELECT id, name, phone, email, location, service_type, monthly_bill, message, created_at,
      external_sync_status, external_sync_attempts, external_synced_at, external_sync_error
     FROM inquiries ORDER BY created_at DESC`,
  ), readLegacyInquiries()]);
  const tursoIds = new Set(tursoRows.map((row) => String(row.id)));
  const merged = new Map(legacyRows.map((row) => [row.id, { ...row, stored_in_turso: tursoIds.has(row.id) }]));
  for (const row of tursoRows) merged.set(String(row.id), { ...row, stored_in_turso: true });
  return [...merged.values()].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
});
