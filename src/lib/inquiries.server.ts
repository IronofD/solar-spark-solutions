import { z } from "zod";
import { getTursoDb } from "./turso.server";
import { mirrorLegacyInquiry } from "./legacy-data.server";

export const inquirySchema = z.object({
  name: z.string().trim().min(1).max(100),
  phone: z.string().trim().max(30).optional().default(""),
  email: z.string().trim().email().max(200).optional().or(z.literal("")),
  location: z.string().trim().max(150).optional().default(""),
  service_type: z.string().trim().max(50).optional().default(""),
  monthly_bill: z.string().trim().max(50).optional().default(""),
  message: z.string().trim().max(2000).optional().default(""),
});

type Inquiry = z.infer<typeof inquirySchema>;

export async function saveInquiry(data: Inquiry) {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const row = {
    id,
    name: data.name,
    phone: data.phone || null,
    email: data.email || null,
    location: data.location || null,
    service_type: data.service_type || null,
    monthly_bill: data.monthly_bill || null,
    message: data.message || null,
    created_at: createdAt,
    external_sync_status: "unknown",
    external_sync_attempts: 0,
    external_synced_at: null,
    external_sync_error: null,
  };

  let tursoStored = false;
  try {
    await getTursoDb().run(
      `INSERT INTO inquiries (id, name, phone, email, location, service_type, monthly_bill, message, created_at, external_sync_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'unknown')`,
      id,
      data.name,
      data.phone || null,
      data.email || null,
      data.location || null,
      data.service_type || null,
      data.monthly_bill || null,
      data.message || null,
      createdAt,
    );
    tursoStored = true;
  } catch (error) {
    console.error("[inquiries] Turso save failed", error instanceof Error ? error.message : "unknown error");
  }

  const legacyStored = await mirrorLegacyInquiry(row);
  return { ok: tursoStored || legacyStored, internalStored: tursoStored, legacyStored, id };
}