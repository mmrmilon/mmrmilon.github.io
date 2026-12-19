import { client, configured, sameOrigin } from "../../../lib/session";
import { NextResponse } from "next/server";
type Context = { params: Promise<{ action: string }> };
const back = (path = "/academy") =>
  NextResponse.redirect(new URL(path, process.env.SITE_URL!), 303);
export async function GET(req: Request, ctx: Context) {
  if (!configured() || (await ctx.params).action !== "callback")
    return new Response(null, { status: 404 });
  const code = new URL(req.url).searchParams.get("code");
  if (!code) return back("/academy?error=login");
  const db = await client();
  const { error } = await db.auth.exchangeCodeForSession(code);
  return back(error ? "/academy?error=login" : "/academy");
}
export async function POST(req: Request, ctx: Context) {
  if (!sameOrigin(req)) return new Response(null, { status: 403 });
  const { action } = await ctx.params;
  const db = await client();
  if (action === "google" || action === "github") {
    const { data, error } = await db.auth.signInWithOAuth({
      provider: action,
      options: {
        redirectTo: new URL("/auth/callback", process.env.SITE_URL!).href,
      },
    });
    return error ? back("/academy?error=login") : NextResponse.redirect(data.url, 303);
  }
  if (action === "logout") {
    const { error } = await db.auth.signOut({ scope: "local" });
    return back(error ? "/academy?error=logout" : "/academy");
  }
  if (action === "enroll") {
    const {
      data: { user },
    } = await db.auth.getUser();
    if (!user) return back("/academy?error=login");
    const { error } = await db.from("enrollments").insert({ course: "fde" });
    if (error) return back(error.code === "23505" ? "/academy" : "/academy?error=enroll");
    return back("/learn/index.html");
  }
  return new Response(null, { status: 404 });
}
