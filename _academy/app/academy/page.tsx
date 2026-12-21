"use client";
import { Awards, type Community } from "../community";
import { useState, useEffect } from "react";
type Account = Community & {
  status: "loading" | "setup" | "guest" | "member" | "enrolled" | "error";
  email?: string;
  done?: number;
};
function Action({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <form method="post" action={"/auth/" + id}>
      <button>{children}</button>
    </form>
  );
}
export default function Home() {
  const [me, set] = useState<Account>({ status: "loading" });
  const [failed, show] = useState(false);
  useEffect(() => {
    show(new URL(location.href).searchParams.has("error"));
    const load = () =>
      fetch("/api/me", { cache: "no-store" })
        .then((r) => r.json())
        .then(set)
        .catch(() => set({ status: "error" }));
    load();
    const refresh = () => {
      void load();
    };
    window.addEventListener("pageshow", refresh);
    return () => window.removeEventListener("pageshow", refresh);
  }, []);
  return (
    <>
      <header>
        <strong>
          <img
            className="mark"
            alt=""
            width="40"
            height="40"
            src="/academy-mark.png"
          />{" "}
          Milon Engineering Academy
        </strong>
        {me.status === "member" || me.status === "enrolled" ? (
          <Action id="logout">Sign out</Action>
        ) : (
          <a href="/">Portfolio ↗</a>
        )}
      </header>
      <main>
        <section>
          <small>MASTERCLASS　 /　 01</small>
          <h1>
            Forward Deployed
            <br />
            AI Engineer
          </h1>
          <p>
            Take a customer problem from discovery to a working software
            delivery platform. Build an AI gateway, orchestrate six agents and
            defend your design in a production review.
          </p>
          <div className="stats">
            <b>16 weeks</b>
            <b>32 lectures</b>
            <b>16 labs</b>
          </div>
        </section>
        <aside>
          {failed && (
            <p role="alert">
              That request failed. Check your account and try again.
            </p>
          )}
          {me.status === "loading" && "Checking your session…"}
          {me.status === "error" && (
            <p>
              Account unavailable. <a href="/academy">Retry</a>
            </p>
          )}
          {me.status === "setup" && (
            <>
              <h2>Setup required</h2>
              <p>Sign-in opens once the academy is connected to Supabase.</p>
            </>
          )}
          {me.status === "guest" && (
            <>
              <small>FREE ENROLLMENT</small>
              <h2>Start learning</h2>
              <p>Sign in to save your progress and notes across devices.</p>
              <Action id="google">Continue with Google</Action>
              <Action id="github">Continue with GitHub</Action>
            </>
          )}
          {(me.status === "member" || me.status === "enrolled") && (
            <>
              <small>YOUR ACCOUNT</small>
              <p>{me.email}</p>
              {me.admin && (
                <p>
                  <a href="/admin">Administration →</a>
                </p>
              )}
              {me.suspended ? (
                <p>Enrollment paused. Contact the academy for access.</p>
              ) : me.status === "member" ? (
                <Action id="enroll">Enroll for free →</Action>
              ) : (
                <>
                  <h2>{(me.done ?? 0) * 1.25}% complete</h2>
                  <progress
                    value={me.done}
                    max={80}
                    aria-label="Course completion"
                  />
                  <a className="primary" href="/learn/index.html">
                    Open course →
                  </a>
                  <a href="/learn/index.html#Dashboard">Learning dashboard</a>
                  <Awards account={me} />
                </>
              )}
            </>
          )}
          <hr />
          <details>
            <summary>Moving from the original course?</summary>
            <p>
              Export JSON in the original dashboard, then use Import JSON inside
              your enrolled course. Import replaces the current account’s
              progress.
            </p>
          </details>
        </aside>
      </main>
      <footer>
        {me.coffee && (
          <p>
            <a
              href={"https://buymeacoffee.com/" + me.coffee}
              target="_blank"
              rel="noopener noreferrer"
            >
              ☕ Buy me a coffee ↗
            </a>{" "}
            · Optional support for new lessons
          </p>
        )}
        <small>COURSE PATH</small>
        <div className="path">
          {[
            "Discovery & AI foundations",
            "Knowledge & agents",
            "Production engineering",
            "Delivery & capstone",
          ].map((name, i) => (
            <div key={name}>
              <span>0{i + 1}</span>
              <h3>{name}</h3>
            </div>
          ))}
        </div>
        <nav className="privacy-links" aria-label="Privacy">
          <a href="/privacy-policy">Privacy Policy</a>
          <a href="/privacy-policy#deletion">Account deletion</a>
        </nav>
      </footer>
    </>
  );
}
