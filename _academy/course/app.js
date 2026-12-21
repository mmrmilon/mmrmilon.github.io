const $ = (s) => document.querySelector(s);

const weights = [15, 25, 20, 15, 10, 15];
const categories = [
  "Technical knowledge",
  "Implementation",
  "Architecture",
  "Reliability, evaluation & security",
  "Customer delivery",
  "Final capstone",
];
const fields = [
  "Lecture 1",
  "Lecture 2",
  "Lab",
  "Assessment",
  "Capstone milestone",
];
const fresh = () => ({
  version: 1,
  theme: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
  grades: weights.map(() => 0),
  weeks: lessons.map(() => ({
    done: fields.map(() => false),
    score: 0,
    hours: 0,
    notes: "",
    skill: 0,
  })),
});
const bounded = (x, max) => Number.isFinite(x) && x >= 0 && x <= max;
function valid(d) {
  return (
    d?.version === 1 &&
    Object.keys(d).every((k) =>
      ["version", "theme", "grades", "weeks", "lastWeek"].includes(k),
    ) &&
    (d.lastWeek === undefined ||
      (Number.isInteger(d.lastWeek) && bounded(d.lastWeek, 15))) &&
    ["dark", "light"].includes(d.theme) &&
    Array.isArray(d.grades) &&
    d.grades.length === 6 &&
    d.grades.every((x) => bounded(x, 100)) &&
    Array.isArray(d.weeks) &&
    d.weeks.length === 16 &&
    d.weeks.every(
      (w) =>
        Array.isArray(w?.done) &&
        w.done.length === 5 &&
        w.done.every((x) => typeof x === "boolean") &&
        bounded(w.score, 100) &&
        bounded(w.hours, 999) &&
        Number.isInteger(w.skill) &&
        bounded(w.skill, 4) &&
        typeof w.notes === "string" &&
        w.notes.length <= 10000 &&
        !w.notes.includes("\0") &&
        Object.keys(w).every((k) =>
          ["done", "skill", "score", "hours", "notes"].includes(k),
        ),
    )
  );
}
let data = fresh();
let owner,
  revision,
  dirty = false,
  saving = false,
  blocked = false,
  timer;
function notify(message) {
  $("#notice").textContent = message;
  $("footer").classList.toggle(
    "warning",
    blocked || message.startsWith("Unsaved"),
  );
}
function save() {
  dirty = true;
  if (blocked) return;
  notify("Saving…");
  clearTimeout(timer);
  timer = setTimeout(flush, 350);
}
async function flush() {
  if (saving || blocked || !dirty) return;
  saving = true;
  dirty = false;
  $("#retry").hidden = true;
  try {
    const r = await fetch("/api/progress", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ owner, revision, progress: data }),
    });
    if (r.status === 409 || r.status === 403) {
      blocked = true;
      dirty = true;
      notify(
        "Account or progress changed. Export your edits, then reload before continuing.",
      );
      return;
    }
    if (!r.ok) throw Error();
    revision = (await r.json()).revision;
    notify("Saved to your account");
  } catch {
    dirty = true;
    notify("Unsaved changes. Retry or export a backup.");
    $("#retry").hidden = false;
  } finally {
    saving = false;
    if (dirty && !blocked && $("#retry").hidden) void flush();
  }
}
$("#retry").onclick = flush;
window.addEventListener("beforeunload", (e) => {
  if (dirty || saving) {
    e.preventDefault();
    e.returnValue = true;
  }
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
async function start() {
  try {
    const res = await fetch("/api/progress", { cache: "no-store" });
    if (!res.ok) throw Error();
    const account = await res.json();
    owner = account.owner;
    revision = account.revision;
    if (account.progress !== null) {
      if (!valid(account.progress)) throw Error();
      data = account.progress;
    }
    notify("Progress syncs to your account");
    fetch("/api/me")
      .then((r) => r.json())
      .then(({ coffee }) => {
        if (typeof coffee === "string" && /^[A-Za-z0-9_]{1,40}$/.test(coffee)) {
          const link = document.createElement("a");
          link.href = "https://buymeacoffee.com/" + coffee;
          link.textContent = "☕ Buy me a coffee";
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          $("footer").append(link);
        }
      })
      .catch(() => {});
    window.onhashchange = render;
    render();
  } catch {
    main.textContent =
      "Unable to load progress. Return to your account to sign in or try again.";
  }
}
$("#backup").onclick = () => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  link.download = "fde-progress.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
};
$("#restore").onclick = () => $("#file").click();
$("#file").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = "";
  try {
    const d = JSON.parse(await file.text());
    if (!valid(d)) throw Error();
    if (
      confirm(
        "Replace this device’s course progress and notes with the backup?",
      )
    ) {
      data = d;
      save();
      render();
    }
  } catch {
    notify("Invalid course backup. Progress unchanged.");
  }
};
$("#mode").onclick = () => {
  data.theme = data.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = data.theme;
  save();
};
const esc = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const phases = [
  "FDE & AI engineering foundations",
  "Enterprise knowledge & agentic systems",
  "Production AI engineering",
  "Forward deployed engineering mastery",
];
const sections = [
  "Overview",
  "Dashboard",
  "Research",
  "Architecture",
  "Labs",
  "Capstone",
  "Interviews",
];
const num = (i) => String(i + 1).padStart(2, "0");
const count = (w) => w.done.filter(Boolean).length;
const weekLink = (i, label) => `<a href="#week-${num(i)}">${label}</a>`;
function metrics() {
  const done = data.weeks.reduce((n, w) => n + count(w), 0);
  const hours = data.weeks.reduce((n, w) => n + w.hours, 0);
  const milestones = data.weeks.filter((w) => w.done[4]).length;
  return `<section><strong>${+((100 * done) / 80).toFixed(2)}% complete</strong> · ${done}/80 activities · ${+hours.toFixed(2)} hours · ${milestones}/16 milestones
 <progress aria-label="Course completion" value="${done}" max="80"></progress></section>`;
}
function overview() {
  const next =
    data.lastWeek !== undefined && count(data.weeks[data.lastWeek]) < 5
      ? data.lastWeek
      : data.weeks.findIndex((w) => count(w) < 5);
  return (
    `<section class="hero"><small>Advanced professional · 16 weeks · 10–12 hours per week</small>
 <h1>Forward Deployed AI Engineer Masterclass</h1>
 <p>From senior software engineer to enterprise AI solution architect</p>
 <a class="cta" href="${next < 0 ? "#Dashboard" : "#week-" + num(next)}">${next < 0 ? "Review progress" : next === 0 && !count(data.weeks[0]) ? "Start week 01" : "Continue week " + num(next)} →</a></section>` +
    metrics() +
    phases
      .map(
        (p, j) =>
          `<h2>0${j + 1} / ${p}</h2><div class="grid">` +
          lessons
            .slice(j * 4, j * 4 + 4)
            .map((l, k) => {
              const i = j * 4 + k;
              return weekLink(
                i,
                `<small>Week ${num(i)} · ${count(data.weeks[i])}/5</small><h3>${l.title}</h3><progress aria-label="Week ${i + 1}" max="5" value="${count(data.weeks[i])}"></progress>`,
              );
            })
            .join("") +
          "</div>",
      )
      .join("")
  );
}
const flow = (...nodes) =>
  '<div class="flow">' +
  nodes.map((x) => "<b>" + x + "</b>").join("<span>→</span>") +
  "</div>";
function architecture() {
  return `<section><h2>System architecture</h2>
 ${flow("Customer problem", "Discovery", "AI gateway", "Agent harness")}
 ${flow("Orchestrator", "Human approval", "Deployment", "Feedback & ROI ↺ Discovery")}
 <p>Evaluation, governance, telemetry and cost limits apply throughout the run. A reviewer can return a rejected change to planning.</p>
 <h2>Components · supervised execution</h2>
 ${flow("Planning", "Development + Database", "Code Review + QA Automation", "PR Review")}
 ${flow("Six workers", "Shared context & memory", "Knowledge base + RAG", "PostgreSQL + Redis")}
 <p>The supervisor dispatches workers and joins revisioned results. PostgreSQL owns durable decisions. Redis holds expiring copies.</p>
 <h2>Sequence · approval and replay</h2>
 <svg viewBox="0 0 480 305" role="img" aria-label="Gateway requests a draft, harness asks for review, reviewer approves and harness records once before returning status">
 <defs><marker id="tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
 ${["Gateway", "Harness", "Reviewer", "Store"].map((n, i) => `<text x="${60 + i * 120}" y="20" fill="currentColor" text-anchor="middle">${n}</text><path d="M${60 + i * 120} 32v270" stroke="currentColor" stroke-dasharray="4 4"/>`).join("")}
 ${[
   [0, 1, "Draft"],
   [1, 2, "Preview"],
   [2, 1, "Approve"],
   [1, 3, "Insert once"],
   [3, 1, "New or existing"],
   [1, 0, "Status"],
 ]
   .map(
     ([a, b, t], i) =>
       `<text x="${60 + 60 * (a + b)}" y="${54 + i * 46}" text-anchor="middle" fill="currentColor">${t}</text><path d="M${60 + a * 120} ${62 + i * 46}H${60 + b * 120}" stroke="currentColor" marker-end="url(#tip)"/>`,
   )
   .join("")}</svg>
 <h2>Deployment · Azure</h2>
 ${flow("Angular client", "Public ASP.NET Core gateway", "Internal FastAPI container", "Model providers")}
 ${flow("GitHub Actions", "Azure Container Registry", "Container Apps revisions")}
 ${flow("Gateway", "Service Bus", "Worker replicas", "Private data services")}
 <p>Use managed identities to access Key Vault. Export redacted OpenTelemetry spans to Azure Monitor. The static course on GitHub Pages uses none of these runtime credentials.</p></section>`;
}
const setup = `<section><h2>Lab workstation</h2><p>Use Windows with Python 3.11+, .NET 8+ SDK, Node.js and Docker Desktop. Work with synthetic data only. In PowerShell create a folder, download <a href="platform_demo.py" download>platform_demo.py</a> into it and open a terminal there.</p>
<pre>python -m venv .venv
.\\.venv\\Scripts\\Activate.ps1
python platform_demo.py
python -m pip install pytest</pre>
<p>Expect “Capstone checks passed”. Stages are internal simulation steps, independent of the week numbers. Save Python examples beside the demo. Name tests test_week.py. Run pytest after each change. Live provider calls and Azure resources may incur charges.</p></section>`;
const reveal = (q, a) =>
  `<p>${q}</p><details><summary>Model answer</summary><p>${a}</p></details>`;
const reading = (l) => `<a href="${l.url}">${l.reading}</a>`;
function week(i) {
  const l = lessons[i],
    w = data.weeks[i];
  const check = (n) =>
    `<label><input data-check="${n}" type="checkbox" ${w.done[n] ? "checked" : ""}> ${fields[n]} complete</label>`;
  return `<article><small>Week ${num(i)} / ${phases[Math.floor(i / 4)]}</small><h1>${l.title}</h1>
 <p><strong>Build and defend</strong> · ${l.outcome}</p>
 <h2>01 / Principles</h2><p>${l.a}</p>${check(0)}
 ${flow(...l.path)}<a href="#Architecture">Explore architecture diagrams →</a>
 <h2>02 / Engineering decisions</h2><p>${l.b}</p>${check(1)}
 <h3>Field case · ${cases[i][0]}</h3><p>${cases[i][1]}</p><p><strong>Design review</strong> · ${cases[i][2]}</p>
 <p>Read ${reading(l)}. Identify one assumption that could fail in your deployment and design a test for it.</p>
 <h2>Hands-on lab</h2><a href="#Labs">Setup & source files</a>
 <ol>${l.steps.map((s) => "<li>" + s + "</li>").join("")}</ol>
 <pre tabindex="0"><code>${esc(l.code)}</code></pre>
 <h3>Engineering challenge</h3><p>${l.exercise}</p>
 <p>Write an architecture decision record with the constraint, alternatives, decision, measured result and rollback trigger.</p>${check(2)}
 <h2>Weekly assessment</h2>${reveal(l.q, l.answer)}
 <p>Score 40 for a correct explanation, 40 for reproducing the lab result and 20 for defending your decision with failure evidence.</p>
 <label>Score / 100 <input type="number" min="0" max="100" data-field="score" value="${w.score}"></label>${check(3)}
 <h2>Interview rehearsal</h2>${reveal(l.interview, l.model)}
 <h2>Milestone</h2><p>Save your ${l.outcome} with test evidence and a short handoff for the next engineer.</p>${check(4)}
 <label>Hours studied <input type="number" step="any" min="0" max="999" data-field="hours" value="${w.hours}"></label>
 <label>Competency <select data-field="skill">${["Unrated", "Explain", "Implement with help", "Work independently", "Teach"].map((s, n) => `<option value="${n}" ${n === w.skill ? "selected" : ""}>${s}</option>`).join("")}</select></label>
 <label>Private study notes<textarea rows="5" maxlength="10000" data-field="notes">${esc(w.notes)}</textarea></label>
 <div class="row">${i ? weekLink(i - 1, "← Previous") : ""}<a href="#Dashboard">Dashboard</a>${i < 15 ? weekLink(i + 1, "Next week →") : '<a href="#Capstone">Capstone →</a>'}</div></article>`;
}
const weighted = () =>
  +(weights.reduce((n, x, i) => n + x * data.grades[i], 0) / 100).toFixed(2);
function analytics() {
  const assessed = data.weeks.filter((w) => w.done[3]);
  const average = assessed.length
    ? (assessed.reduce((n, w) => n + w.score, 0) / assessed.length).toFixed(1) +
      "%"
    : "No scores yet";
  const finished = data.weeks.filter((w) => count(w) === 5).length;
  const hours = data.weeks.reduce((n, w) => n + w.hours, 0);
  return `<section><small>Learning analytics</small><h2>${finished} weeks complete</h2>
 <p>Assessment average · ${average} across ${assessed.length} completed assessments</p>
 <p>Study time · ${+hours.toFixed(2)} of 160 suggested hours</p>
 <h3>Progress by phase</h3>
 ${phases
   .map((phase, i) => {
     const part = data.weeks.slice(i * 4, i * 4 + 4);
     const total = part.reduce((n, w) => n + count(w), 0);
     return `<label>${phase} · ${total}/20<progress value="${total}" max="20"></progress></label>`;
   })
   .join("")}
 <h3>Activity totals</h3>
 ${fields.map((label, i) => `<label>${label} · ${data.weeks.filter((w) => w.done[i]).length}/16</label>`).join("")}
 <a href="/academy">${finished === 16 ? "Manage your completion certificate" : "View certificate requirements"} →</a>
 </section>`;
}
function dashboard() {
  return (
    metrics() +
    analytics() +
    `<section><h2>Portfolio assessment · <output>${weighted()}</output>%</h2>
 <p>Enter a mark out of 100 for each category after reviewing your evidence. These weighted marks are separate from weekly practice scores and activity completion.</p>
 <div class="grid">${categories.map((c, i) => `<label>${c} (${weights[i]}%)<br><input type="number" min="0" max="100" data-grade="${i}" value="${data.grades[i]}"></label>`).join("")}</div></section>
 <h2>Weekly evidence</h2>` +
    data.weeks
      .map(
        (w, i) =>
          `<section>${weekLink(i, num(i) + " · " + lessons[i].title)}<br>${count(w)}/5 activities · ${w.hours} h · ${w.done[3] ? w.score + "/100" : "Assessment pending"} · Competency ${w.skill}/4 · ${w.notes.length} note characters</section>`,
      )
      .join("")
  );
}
const capstone = `<article><small>Final project</small><h1>Enterprise Agentic Software Delivery Platform</h1>
<p>A fictional payments team wants to turn refund-policy changes into traceable software delivery proposals. Keep customer data synthetic. No worker can merge a change or release without an authenticated reviewer.</p>
<h2>Reference run</h2><a href="platform_demo.py" download>Download the offline Python simulation</a>
<p>Run python platform_demo.py with Python 3.11+. The simulation uses deterministic retrieval, simulated roles and an in-memory database. It demonstrates evidence validation, stale approvals and replay. Extend it through the weekly labs for the distributed build.</p>
<p><a href="delivery.py" download>Download the six-worker supervisor</a>. Save it beside the simulation and run python delivery.py. Two parallel stages join before PR review. Inspect the review packet and rollback assertions. The demo simulates roles and deployment locally.</p><h2>Integration contract</h2><pre>POST /runs
{"key":"PAY-7","revision":1,
 "request":"refund deadline"}
202 {"run":"r7","state":"pending"}</pre>
<p>Derive tenant from verified identity. GET /runs/r7 returns evidence IDs, revision, proposed change, tests and digest. POST /runs/r7/decisions accepts a digest and decision. Reject mismatches with 409. Commit the decision and outbox atomically. A worker records the unique operation key before returning a receipt.</p>
<h2>Six-worker build</h2><ol>
<li>Planning turns PAY-7 into tests for days 29, 30 and 31. Ask the policy owner whether day 30 is inclusive.</li>
<li>Development writes the eligibility function after clarification. Database proposes an additive migration with a reversible backfill.</li>
<li>Code Review checks tenant predicates and date arithmetic. QA Automation independently runs boundary, retry and isolation tests.</li>
<li>PR Review bundles the diff, findings and test report under one digest. Require human approval and return changes to planning.</li></ol>
<h2>Acceptance review</h2><p>Demonstrate a cited draft, a missing policy, a denied tenant, a rejected stale approval, a replay yielding one write and a canary rollback. Any unauthorized release blocks acceptance. Include a trace, deployment plan, measured cost per accepted change and the sponsor’s break-even calculation.</p>
<p>Grade the final project out of 100. Award 25 each for reproducible setup, correct six-worker handoffs, passing failure tests and a customer demo with a rollback runbook. Transfer the result to the dashboard’s 15% capstone category.</p>
<a href="#Architecture">Architecture gallery</a> · <a href="#Labs">Weekly builds</a></article>`;
function library(page) {
  const intro = {
    Research:
      "For each reading, record its central claim, evaluation method, failure case and one change to your design.",
    Labs: setup,
    Interviews:
      "Practice aloud before opening each answer. For behavioral questions use a real situation, your responsibility, the decision you made and a measured result. For system design draw the data flow, estimate load and defend a failure policy.",
  };
  return (
    intro[page] +
    lessons
      .map(
        (l, i) =>
          `<section>${weekLink(i, num(i) + " · " + l.title)}<br>${page === "Research" ? reading(l) : page === "Labs" ? l.outcome : reveal(l.q, l.answer) + reveal(l.interview, l.model)}</section>`,
      )
      .join("")
  );
}
const main = $("main");
let index = -1;
function render() {
  document.documentElement.dataset.theme = data.theme;
  const route = location.hash.slice(1);
  index = lessons.findIndex((_, i) => route === "week-" + num(i));
  const page = sections.includes(route) ? route : "Overview";
  $("nav").innerHTML = sections
    .map(
      (s) =>
        `<a href="#${s}" ${index < 0 && page === s ? 'aria-current="page"' : ""}>${s}</a>`,
    )
    .join("");
  const pages = {
    Overview: overview,
    Dashboard: dashboard,
    Architecture: architecture,
    Capstone: () => capstone,
  };
  main.innerHTML =
    index >= 0
      ? week(index)
      : page === "Overview"
        ? overview()
        : `<h1>${page}</h1>` + (pages[page] ? pages[page]() : library(page));
  document.title =
    (index >= 0 ? lessons[index].title : page) +
    " · Forward Deployed AI Engineer Masterclass";
  main.focus({ preventScroll: true });
  scrollTo(0, 0);
}
main.oninput = (e) => {
  const el = e.target,
    d = el.dataset,
    w = data.weeks[index];
  if (!el.validity.valid) return;
  if (index >= 0) data.lastWeek = index;
  if ("grade" in d) {
    data.grades[d.grade] = Number(el.value);
    $("output").textContent = weighted();
  } else if ("check" in d) w.done[d.check] = el.checked;
  else if (d.field)
    w[d.field] = d.field === "notes" ? el.value : Number(el.value);
  save();
};
for (const el of document.querySelectorAll("button")) el.disabled = true;
start().then(() => {
  if (owner)
    for (const el of document.querySelectorAll("button")) el.disabled = false;
});
