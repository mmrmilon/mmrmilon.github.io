import { session, configured } from "../../../lib/session";
import { readFile } from "node:fs/promises";
import path from "node:path";
const files = new Map(
  Object.entries({
    "index.html": "text/html",
    "app.js": "text/javascript",
    "lessons.js": "text/javascript",
    "style.css": "text/css",
    "platform_demo.py": "text/plain",
    "delivery.py": "text/plain",
  }),
);
export async function GET(
  req: Request,
  { params }: { params: Promise<{ asset: string }> },
) {
  const { asset } = await params;
  const mime = files.get(asset);
  if (!mime || !configured()) return new Response(null, { status: 404 });
  const { row } = await session();
  if (!row)
    return asset === "index.html"
      ? Response.redirect(new URL("/academy", process.env.SITE_URL!))
      : new Response(null, { status: 403 });
  const body = await readFile(path.join(process.cwd(), "course", asset));
  return new Response(body, {
    headers: {
      "Content-Type": mime + "; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Content-Security-Policy":
        "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
    },
  });
}
