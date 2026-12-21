"use client";
import { useState, useEffect } from "react";
import { change } from "../community";
type Learner = {
  id: string;
  email: string;
  active: boolean;
  updated: string | null;
  joined: string;
  done: number;
  weeks: number[];
  certificate: "issued" | "revoked" | "none";
};
type Report = { rows: Learner[]; self: string };
export default function Admin() {
  const [data, set] = useState<Report>();
  const [notice, message] = useState("Checking administrator access…");
  const [search, filter] = useState("");
  const [handle, edit] = useState("");
  const [busy, lock] = useState(false);
  async function load() {
    const [roster, account] = await Promise.all([
      fetch("/api/community", { cache: "no-store" }),
      fetch("/api/me", { cache: "no-store" }),
    ]);
    if (!roster.ok) {
      set(undefined);
      message(
        roster.status === 403
          ? "Administrator access required."
          : "Report unavailable.",
      );
      return;
    }
    edit((await account.json()).coffee ?? "");
    set(await roster.json());
    message("");
  }
  useEffect(() => {
    load().catch(() => message("Report unavailable."));
  }, []);
  async function update(operation: string, target?: string) {
    if (
      !confirm(
        operation === "coffee"
          ? handle
            ? "Direct support payments to buymeacoffee.com/" + handle + "?"
            : "Hide the support link?"
          : operation +
              " for " +
              data?.rows.find((r) => r.id === target)?.email +
              "?",
      )
    )
      return;
    lock(true);
    try {
      await change({ operation, target, handle });
      await load();
      message("Saved.");
    } catch {
      message("Unable to save. Refresh and check your access.");
    } finally {
      lock(false);
    }
  }
  const rows = data?.rows ?? [];
  const active = rows.filter((r) => r.active);
  const complete = active.filter((r) => r.done === 80).length;
  const percent = (n: number) =>
    active.length ? Math.round((n * 100) / active.length) + "%" : "—";
  return (
    <>
      <header>
        <a href="/academy">← Academy</a>Administration
      </header>
      <main className="report">
        <p role="status">{notice}</p>
        {data && (
          <>
            <small>FORWARD DEPLOYED AI ENGINEER</small>
            <h1>Course activity</h1>
            <div className="numbers">
              {[
                ["Enrollments", rows.length],
                ["Active access", active.length],
                ["Completed", complete],
                ["Completion rate", percent(complete)],
                [
                  "Valid certificates",
                  active.filter((r) => r.certificate === "issued").length,
                ],
                [
                  "Saved in 30 days",
                  active.filter(
                    (r) =>
                      r.updated &&
                      Date.parse(r.updated) > Date.now() - 30 * 86400000,
                  ).length,
                ],
              ].map(([title, value]) => (
                <div key={title}>
                  <strong>{value}</strong>
                  {title}
                </div>
              ))}
            </div>
            <h2>Weekly completion</h2>
            <p>
              Share of active enrollments with all five activities checked.
              Counts reflect self-reported work, including imported backups.
            </p>
            <div className="weeks">
              {Array.from({ length: 16 }, (_, i) => {
                const count = active.filter((r) => r.weeks[i] === 5).length;
                return (
                  <label key={i}>
                    Week {i + 1} · {percent(count)}
                    <progress value={count} max={active.length || 1} />
                  </label>
                );
              })}
            </div>
            <h2>Learners</h2>
            <label>
              Search by email
              <input
                type="search"
                value={search}
                onChange={(e) => filter(e.target.value)}
              />
            </label>
            <p>
              Pausing access keeps progress and hides the certificate.
              Revocation disables verification until you reinstate the record.
            </p>
            {rows
              .filter((r) =>
                r.email?.toLowerCase().includes(search.toLowerCase()),
              )
              .map((r) => (
                <section className="learner" key={r.id}>
                  <div>
                    <strong>{r.email}</strong>
                    <p>
                      Joined {r.joined.slice(0, 10)} ·{" "}
                      {r.active ? "Active" : "Paused"} · {r.done}/80 ·
                      Certificate {r.certificate}
                    </p>
                  </div>
                  {r.id !== data.self && (
                    <button
                      disabled={busy}
                      onClick={() =>
                        update(r.active ? "pause" : "resume", r.id)
                      }
                    >
                      {r.active ? "Pause" : "Resume"} access
                    </button>
                  )}
                  {r.certificate !== "none" && (
                    <button
                      disabled={busy}
                      onClick={() =>
                        update(
                          r.certificate === "issued" ? "revoke" : "reinstate",
                          r.id,
                        )
                      }
                    >
                      {r.certificate === "issued" ? "Revoke" : "Reinstate"}{" "}
                      certificate
                    </button>
                  )}
                </section>
              ))}
            <h2>Community support</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void update("coffee");
              }}
            >
              <label>
                Buy Me a Coffee username
                <input
                  value={handle}
                  onChange={(e) => edit(e.target.value)}
                  pattern="[A-Za-z0-9_]{0,40}"
                  maxLength={40}
                />
              </label>
              <p>
                {handle
                  ? "https://buymeacoffee.com/" + handle
                  : "Leave blank to hide the support link."}
              </p>
              <button disabled={busy}>Save support link</button>
            </form>
          </>
        )}
      </main>
    </>
  );
}
