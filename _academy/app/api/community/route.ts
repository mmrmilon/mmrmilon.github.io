import { z } from "zod";
import { client, configured, sameOrigin } from "../../../lib/session";

const requestSchema = z.discriminatedUnion("operation", [
  z.object({
    operation: z.literal("issue"),
    name: z.string().trim().min(1).max(80),
  }),
  z.object({ operation: z.literal("unpublish") }),
  z.object({
    operation: z.literal("coffee"),
    handle: z.string().regex(/^[A-Za-z0-9_]{0,40}$/),
  }),
  z.object({
    operation: z.enum(["pause", "resume", "revoke", "reinstate"]),
    target: z.uuid(),
  }),
]);
const fail = (status: number) => new Response(null, { status });
export async function GET() {
  if (!configured()) return fail(503);
  const db = await client();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return fail(403);
  const { data, error } = await db.rpc("academy_roster");
  if (error) return fail(error.code === "42501" ? 403 : 503);
  return Response.json(
    { rows: data, self: user.id },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail(403);
  const parsed = requestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(400);
  const db = await client();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return fail(403);
  const body = parsed.data;
  const { data, error } =
    body.operation === "issue"
      ? await db.rpc("academy_issue", { display_name: body.name })
      : body.operation === "unpublish"
        ? await db.rpc("academy_unpublish")
        : await db.rpc("academy_manage", {
            operation: body.operation,
            target: "target" in body ? body.target : null,
            handle: "handle" in body ? body.handle : null,
          });
  if (error) return fail(error.code === "42501" ? 403 : 400);
  return Response.json({ code: data });
}
