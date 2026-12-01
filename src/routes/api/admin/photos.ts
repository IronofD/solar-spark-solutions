import { createFileRoute } from "@tanstack/react-router";
import { requireClerkAdmin } from "@/lib/clerk.server";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
]);

export const Route = createFileRoute("/api/admin/photos")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const { db } = await requireClerkAdmin();
          const form = await request.formData();
          const file = form.get("file");
          if (!(file instanceof File)) return Response.json({ error: "Choose an image file." }, { status: 400 });

          const extension = IMAGE_TYPES.get(file.type);
          if (!extension) return Response.json({ error: "Use a JPEG, PNG, WebP, or AVIF image." }, { status: 415 });
          if (file.size < 1 || file.size > MAX_PHOTO_BYTES) {
            return Response.json({ error: "Image files must be 5 MB or smaller." }, { status: 413 });
          }

          const path = `${crypto.randomUUID()}.${extension}`;
          const data = new Uint8Array(await file.arrayBuffer());
          await db.run(
            "INSERT INTO photo_files (path, content_type, data, byte_length) VALUES (?, ?, ?, ?)",
            path,
            file.type,
            data,
            data.byteLength,
          );
          return Response.json({ url: `/api/public/photo/${path}` });
        } catch (error) {
          const message = error instanceof Error ? error.message : "Administrator access is required.";
          const status = message.includes("Sign in") ? 401 : message.includes("Administrator") ? 403 : 500;
          return Response.json({ error: status === 500 ? "Photo upload failed." : message }, { status });
        }
      },
    },
  },
});