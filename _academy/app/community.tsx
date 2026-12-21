"use client";
import { useState } from "react";
export type Community = {
  admin?: boolean;
  coffee?: string;
  suspended?: boolean;
  certificate?: { code: string; revoked: boolean };
};
export async function change(payload: object) {
  const res = await fetch("/api/community", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw Error("Unable to update. Check permissions and reload.");
  return res.json();
}
export function Awards({
  account: a,
}: {
  account: Community & { done?: number };
}) {
  const [error, set] = useState(false);
  const [busy, lock] = useState(false);
  async function submit(name?: string) {
    lock(true);
    try {
      await change(
        name ? { operation: "issue", name } : { operation: "unpublish" },
      );
      location.reload();
    } catch {
      set(true);
      lock(false);
    }
  }
  return (
    <div className="award">
      <h3>Certificate of completion</h3>
      {a.certificate?.revoked ? (
        <p>Certificate revoked. Contact the academy for review.</p>
      ) : a.certificate ? (
        <>
          <a href={"/certificate/" + a.certificate.code}>
            View or print certificate →
          </a>
          <p>Anyone with the link can verify this record.</p>
          <button
            disabled={busy}
            onClick={() =>
              confirm("Permanently invalidate this public link?") && submit()
            }
          >
            Unpublish certificate
          </button>
        </>
      ) : a.done === 80 ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const name = String(
              new FormData(e.currentTarget).get("name"),
            ).trim();
            if (name) void submit(name);
          }}
        >
          <label>
            Certificate name
            <input name="name" maxLength={80} required pattern=".*\S.*" />
          </label>
          <label>
            <input type="checkbox" required /> I agree to share my chosen name,
            course and issue date with anyone who has the verification link.
          </label>
          <button disabled={busy}>Publish completion record</button>
        </form>
      ) : (
        <p>
          Complete all 80 self-reported activities to unlock your printable
          certificate. {80 - (a.done ?? 0)} remaining.
        </p>
      )}
      {error && (
        <p role="alert">
          Could not update your record. Reload and check your saved progress.
        </p>
      )}
    </div>
  );
}
