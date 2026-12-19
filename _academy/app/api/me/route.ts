import { configured, session } from "../../../lib/session";
import { progress } from "../../../lib/schema";
export async function GET() {
  if (!configured()) return Response.json({ status: "setup" });
  const { user, row } = await session();
  if (!user) return Response.json({ status: "guest" });
  const p = progress.nullable().parse(row?.progress ?? null);
  const done = p?.weeks.flatMap((w) => w.done).filter(Boolean).length ?? 0;
  return Response.json(
    { status: row ? "enrolled" : "member", email: user.email, done },
    { headers: { "Cache-Control": "private,no-store" } },
  );
}
