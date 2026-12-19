# Milon Engineering Academy · V1.0

Next.js 16 and TypeScript, Supabase Auth (Google and GitHub with PKCE), PostgreSQL and Vercel. The course retains its original lesson renderer, styling, 16 modules, assessments, diagrams, interview practice and two Python downloads. Versioned course files live under `course/` outside the public asset directory. Next.js checks enrollment before serving each one.

## Release checklist

- [x] Port the 16-week course without modifying GitHub Pages
- [x] Add account, provider login, local sign-out and free enrollment
- [x] Add owner-only PostgreSQL progress with revision checks
- [x] Sync dashboard, last edited week, notes, marks, milestones, hours and theme
- [x] Keep legacy JSON export and import
- [x] Package deployment settings, migration and automated tests
- [ ] Configure real provider credentials and production environment
- [ ] Verify two distinct live accounts, production downloads and OAuth redirects
- [ ] Switch portfolio link after launch checks

## Deploy

1. Create a Supabase project for the academy. Run [the SQL migration](supabase/migrations/001_academy.sql) once in its SQL editor on a fresh project. It creates the course catalog, a free published course and enrollment records keyed by learner and course. No application service-role key is required.
2. Import the repository into Vercel. Set the project root to `_academy`, the production branch to `feature/academy-v1` for this release, framework to Next.js and Node to 24. Use a stable deployment domain. If using a separate repository with this folder at its root, use its default branch and root instead.
3. Set the three variables from [.env.example](.env.example) in the hosting environment. SITE_URL must be the exact canonical HTTPS origin without a trailing slash. Use the project URL and publishable key from Supabase. Never put provider secrets, database passwords or a service-role key into this app or Git. Requests from other origins are rejected.
4. In Supabase Authentication URL Configuration set Site URL to the same origin and allow the exact redirect `https://YOUR-ACADEMY-DOMAIN/auth/callback`. For local testing add `http://localhost:3000/auth/callback` in a development project.
5. In [Google Cloud](https://console.cloud.google.com/auth/clients) create a web OAuth client, configure the consent screen and test users, and set the authorized redirect URI to the Supabase provider callback `https://PROJECT-REF.supabase.co/auth/v1/callback`. In [GitHub developer settings](https://github.com/settings/developers) create an OAuth App with the academy homepage and the same Supabase callback. Copy the exact callback from the Supabase dashboard when using custom domains.
6. Enable both providers under Supabase Authentication → Providers. Enter each provider ID and secret there only. Disable other sign-in methods for a social-only project. Move the Google consent screen out of test mode before public launch. Redeploy after changing hosting variables.
7. In a private browser session verify anonymous requests to /learn/lessons.js and /api/progress are denied. Sign in, enroll, edit a lesson and wait for the saved message. Sign in to the same account on another device and verify the dashboard, notes and downloads. With a different verified email confirm a separate empty enrollment. Verify logout, provider cancellation and stale-tab conflict behavior. Check the privacy notice and support contact before inviting learners.
8. After verification, point the portfolio Courses card to the canonical academy URL. Keep the legacy dashboard accessible during migration. To roll back, restore the original link and previous Vercel deployment. Retain learner records and back up the database before future migrations.

## Learner migration

Export JSON from the original GitHub Pages dashboard. In the new app, sign in, enroll, open the course, and select Import JSON. Export current work before accepting replacement. The old browser storage is never uploaded automatically. Backups contain personal notes, so keep them private. Reload another open session to see new changes. A conflicting save is blocked. Export unsaved edits before reloading and reconcile changes manually.

## Development and verification

Use Node 24. Run `npm ci`, copy `.env.example` to `.env.local`, supply development settings and run `npm run dev`. With no configuration the homepage displays a setup message and course access stays closed.

Run `npm test` for validation and embedded PostgreSQL tests, then `npm run build`. To exercise a local fixture without provider credentials, run `sh tests/serve.sh` after building and run `python tests/browser.py` in another terminal with Python Playwright and /usr/bin/chromium installed. Restart the fixture for each run. It binds to loopback only and simulates a single identity on two devices. It is separate from the deployed app. Live provider consent, hosted Supabase and Vercel require a separate smoke test.

## Boundaries

The SQL policies enforce active enrollment, limit edits to the learner's own progress and prevent self-enrollment in paid courses. The course uses one JSONB snapshot per enrollment, with a revision increment on every update. This is self-reported learning progress, unsuitable as certified exam evidence. Course materials are versioned in Git. Existing public copies and repository history remain accessible. Move future restricted material to private storage before selling access. Billing, donations, certificates and administration are outside V1.0.
