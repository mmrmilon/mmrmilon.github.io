import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import { z } from "zod";
import Print from "./print";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Verify completion · Milon Engineering Academy",
  robots: { index: false, follow: false },
};
export default async function Certificate({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  if (!z.uuid().safeParse(code).success) notFound();
  const db = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data, error } = await db.rpc("academy_verify", { ticket: code });
  if (error) throw Error("Verification temporarily unavailable");
  if (!data) notFound();
  return (
    <>
      <header>
        <a href="/academy">← Academy</a>
        <Print />
      </header>
      <main className="credential">
        <img src="/academy-mark.png" width="72" height="72" alt="" />
        <div>Milon Engineering Academy</div>
        <small>VERIFIED RECORD · CERTIFICATE OF COMPLETION</small>
        <h1>{data.recipient}</h1>
        <p>Recorded completion of all 80 activities across 16 weeks of the</p>
        <h2>Forward Deployed AI Engineer Masterclass</h2>
        <p>
          Issued{" "}
          {new Date(data.issued).toLocaleDateString("en-GB", {
            dateStyle: "long",
            timeZone: "UTC",
          })}
        </p>
        <p>
          Based on self-reported coursework. This certificate does not verify
          identity, exam performance or professional accreditation.
        </p>
        <a href={"/certificate/" + code}>
          {process.env.SITE_URL}/certificate/{code}
        </a>
      </main>
    </>
  );
}
