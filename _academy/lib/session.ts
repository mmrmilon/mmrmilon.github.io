import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export const configured = () =>
  Boolean(
    process.env.SITE_URL &&
    process.env.SUPABASE_URL &&
    process.env.SUPABASE_PUBLISHABLE_KEY,
  );
export function sameOrigin(req: Request) {
  return (
    configured() &&
    req.headers.get("origin") === new URL(process.env.SITE_URL!).origin
  );
}
export async function client() {
  const jar = await cookies();
  return createServerClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => jar.getAll(),
        setAll(items) {
          for (const { name, value, options } of items)
            jar.set(name, value, {
              ...options,
              httpOnly: true,
              secure: process.env.SITE_URL!.startsWith("https:"),
              sameSite: "lax",
            });
        },
      },
    },
  );
}
export async function session() {
  const db = await client();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return { db, user: null, row: null };
  const { data: row, error } = await db
    .from("enrollments")
    .select("revision,progress")
    .eq("learner", user.id)
    .eq("course", "fde")
    .maybeSingle();
  if (error) throw new Error("Enrollment lookup unavailable");
  return { db, user, row };
}
