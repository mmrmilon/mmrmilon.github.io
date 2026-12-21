# Milon Engineering Academy · V1.1

Next.js 16 and TypeScript, Supabase Auth (Google and GitHub with PKCE), PostgreSQL and Netlify. The course retains its original lesson renderer, styling, 16 modules, assessments, diagrams, interview practice and two Python downloads. Versioned course files live under `course/` outside the public asset directory. Next.js checks enrollment before serving each one.

## Release checklist

- [x] Port the 16-week course without modifying the original portfolio
- [x] Add account, provider login, local sign-out and free enrollment
- [x] Add owner-only PostgreSQL progress with revision checks
- [x] Sync dashboard, last edited week, notes, marks, milestones, hours and theme
- [x] Keep legacy JSON export and import
- [x] Package deployment settings, migration and automated tests
- [ ] Configure real provider credentials and production environment
- [ ] Verify two distinct live accounts, production downloads and OAuth redirects
- [ ] Switch portfolio link after launch checks

## Netlify and Supabase CI/CD

[GitHub Actions](../.github/workflows/pipeline.yml) follows PromptChamp's checks and production jobs. Pushes to the academy branch and master, PRs into master and manual runs execute CI. CI uses a disposable PostgreSQL 17 service, mock OAuth, Chromium and a Netlify offline build. Only master outside PRs can deploy. Missing configuration skips deployment and records a warning. Production deployments are serialized.

The deployed portfolio stays at / and Tech Diary at /techdiary/. The generated /courses/ catalog opens /academy. The previous /courses/fde-masterclass/ address becomes a local backup exporter on Netlify. The Next.js server handles /auth, /api and /learn. Only the generated public assets and Netlify function bundle are deployed. The source portfolio and original GitHub Pages site are unchanged.

### One-time setup before merging

1. Use a dedicated Supabase project and the existing portfolio Netlify site. Record the last working Netlify deployment for rollback. Disable competing Netlify Git auto-publishing before merging so an unchecked repository-root build cannot replace the verified app. Keep CLI deployments enabled. Use the default Netlify project root settings with no conflicting UI build or publish overrides. The CLI runs inside _academy using its netlify.toml and locked Next.js adapter. Use Node 24 for builds and a supported Node runtime for Functions.
2. In GitHub Settings → Environments create **production**, restrict deployment to master and configure reviewers if desired. Set the following values for this portfolio, independently of PromptChamp.

| Setting | Type | Value |
|---|---|---|
| NETLIFY_AUTH_TOKEN | Secret | Netlify token with site deployment and environment variable access |
| NETLIFY_SITE_ID | Secret | Existing portfolio project ID |
| PRODUCTION_DATABASE_URL | Secret | Supabase Connect → Session pooler PostgreSQL URI, port 5432, encoded password, no query string. Use the same project as SUPABASE_URL. |
| SUPABASE_DB_CA | Optional secret | PEM certificate from Supabase when the endpoint needs its own root CA. TLS verification stays enabled. |
| SUPABASE_URL | Secret | Supabase project HTTPS origin |
| SUPABASE_PUBLISHABLE_KEY | Secret | Publishable key or legacy anon key. Never use service role. |
| PUBLIC_APP_URL | Variable | Exact Netlify primary HTTPS origin, including a custom domain if configured, without a path or trailing slash |

3. In Supabase Auth set Site URL to PUBLIC_APP_URL and allow the exact redirect PUBLIC_APP_URL/auth/callback. Create Google Web and GitHub OAuth clients pointing to the Supabase provider callback https://PROJECT-REF.supabase.co/auth/v1/callback. Use the exact URL in the Supabase dashboard. Configure provider IDs and secrets in Supabase only. Enable Google and GitHub, disable other providers for social-only sign-in and configure consent and test users.
4. Review the migration and back up any existing database. Use a fresh schema for the first deployment. The runner applies SQL files in filename order under a PostgreSQL advisory lock and records checksums in academy_private.migrations. Do not manually apply 001 first. If you already ran it using the previous instructions, reconcile that schema with the migration before adopting the ledger. A conflicting table stops deployment. Keep applied files immutable and add new backward-compatible migrations.
5. Merge the verified branch to master or run the workflow manually on master after setup. Only SITE_URL, SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are synced to Netlify production. Existing keys must include Functions scope. The database credential stays in the migration step. A failed deployment does not revert database migrations or runtime settings.
6. Check the production job summary, then test both social logins, enrollment, saves across devices and a second independent account. Verify callback redirects, course downloads, progress export and logout. For rollback restore the previous Netlify deploy and any changed environment values, then fix the schema forward. Review privacy and support details before inviting learners.

## Learner migration

Export JSON from the original the original portfolio dashboard. In the new app, sign in, enroll, open the course, and select Import JSON. Export current work before accepting replacement. The old browser storage is never uploaded automatically. Backups contain personal notes, so keep them private. Reload another open session to see new changes. A conflicting save is blocked. Export unsaved edits before reloading and reconcile changes manually.

## Development and verification

Use Node 24. Run `npm ci`, copy `.env.example` to `.env.local`, supply development settings and run `npm run dev`. With no configuration the homepage displays a setup message and course access stays closed.

Run `npm test` for validation and embedded PostgreSQL tests, then `npm run build`. To exercise a local fixture without provider credentials, run `sh tests/serve.sh` after building and run `python tests/browser.py` in another terminal with Python Playwright and /usr/bin/chromium installed. Restart the fixture for each run. It binds to loopback only and simulates a single identity on two devices. It is separate from the deployed app. Live provider consent, hosted Supabase and Netlify require a separate smoke test.

## Boundaries

The SQL policies enforce active enrollment, limit edits to the learner's own progress and prevent self-enrollment in paid courses. The course uses one JSONB snapshot per enrollment, with a revision increment on every update. This is self-reported learning progress, unsuitable as certified exam evidence. Course materials are versioned in Git. Existing public copies and repository history remain accessible. Move future restricted material to private storage before selling access. Paid subscriptions remain outside V1.1.

## V1.1 · Community and completion

- [x] Track learner activity by phase and activity type, with averages for completed assessments.
- [x] Add optional completion records, printable public verification and learner unpublishing.
- [x] Add administrator-only enrollment analytics, learner lookup, access controls and certificate revocation.
- [x] Add optional Buy Me a Coffee configuration and update privacy disclosures.

The administrator opens /admin with the existing confirmed owner account. Migration 002 resolves the unique matching email once. Authorization subsequently checks the Supabase UUID stored in academy_private.admins. If no owner matched, confirm the correct UUID under Supabase Authentication → Users, then use the SQL editor as database owner to insert that verified UUID into academy_private.admins(learner). Never grant this role from an editable user profile.

Use Community support at the bottom of /admin to set the Buy Me a Coffee username. Confirm the displayed destination before saving. An empty username removes the links from both the academy and the course. No payment or donor details enter the application.

Completing all five activities for each of the 16 weeks unlocks an optional certificate in /academy. The database checks completion at issuance. The named certificate is a historical, self-reported record, including imported work. A new progress import does not edit an issued record. Unpublishing invalidates the link. Administrators can revoke or reinstate records and pause or resume enrollment. Pausing hides verification while preserving learner data. Account deletion cascades to certificates and admin membership.

Run the PostgreSQL 17 suite with CI_PG_URL pointing to an empty disposable local database. It tests permissions and the full certificate lifecycle. The browser suite uses fixtures only. Production smoke tests confirm guest access is denied to the roster.
