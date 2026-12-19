import { session, sameOrigin, configured } from "../../../lib/session";
import { progress, change } from "../../../lib/schema";
const fail = (status: number) => new Response(null, { status });
export async function GET() {
  if (!configured()) return fail(503);
  const { user, row } = await session();
  if (!user || !row) return fail(403);
  if (row.progress !== null && !progress.safeParse(row.progress).success)
    return fail(422);
  return Response.json(
    { owner: user.id, ...row },
    { headers: { "Cache-Control": "private,no-store" } },
  );
}
export async function PUT(req: Request) {
  if (
    !sameOrigin(req) ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return fail(403);
  const input = change.safeParse(await req.json().catch(() => null));
  if (!input.success) return fail(400);
  const { user, row, db } = await session();
  if (!row || user?.id !== input.data.owner) return fail(403);
  const { data, error } = await db
    .from("enrollments")
    .update({ progress: input.data.progress })
    .eq("learner", user.id)
    .eq("course", "fde")
    .eq("revision", input.data.revision)
    .select("revision")
    .maybeSingle();
  if (error) return fail(503);
  return data ? Response.json(data) : fail(409);
}
