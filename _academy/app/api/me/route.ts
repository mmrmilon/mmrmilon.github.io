import { configured, session } from "../../../lib/session";
import { progress } from "../../../lib/schema";
export async function GET() {
  if (!configured()) return Response.json({ status: "setup" });
  const { db, user, row } = await session();
  const { data: info } = await db.rpc("academy_info");
  const headers = { "Cache-Control": "private,no-store" };
  if (!user)
    return Response.json(
      { status: "guest", coffee: info?.coffee },
      { headers },
    );
  const p = progress.nullable().parse(row?.progress ?? null);
  const done = p?.weeks.flatMap((w) => w.done).filter(Boolean).length ?? 0;
  return Response.json(
    { status: row ? "enrolled" : "member", email: user.email, done, ...info },
    { headers },
  );
}
