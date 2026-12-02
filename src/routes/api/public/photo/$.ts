import { createFileRoute } from "@tanstack/react-router";
import { getTursoDb } from "@/lib/turso.server";
import { readLegacyPhoto } from "@/lib/legacy-data.server";

export const Route = createFileRoute("/api/public/photo/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = (params as { _splat?: string })._splat ?? "";
        if (!/^[a-f0-9-]+\.(?:jpg|jpeg|png|webp|avif)$/i.test(path)) {
          return new Response("Not found", { status: 404 });
        }

        const row = await getTursoDb().get("SELECT content_type, data FROM photo_files WHERE path = ?", path);
        const legacy = row?.data instanceof Uint8Array ? null : await readLegacyPhoto(path);
        const storedBytes = row?.data instanceof Uint8Array ? row.data : legacy?.bytes;
        if (!storedBytes) return new Response("Not found", { status: 404 });

        const bytes = Uint8Array.from(storedBytes).buffer;
        return new Response(bytes, {
          headers: {
            "content-type": typeof row?.content_type === "string" ? row.content_type : legacy?.contentType ?? "image/jpeg",
            "cache-control": "public, max-age=31536000, immutable",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});