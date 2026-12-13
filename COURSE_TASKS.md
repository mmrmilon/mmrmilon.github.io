# Forward Deployed AI Engineer Masterclass
- [x] Inspect portfolio and isolate Courses navigation
- [x] Reconcile with approved four phases, weekly outcomes and architecture
- [x] Develop 16 lectures, labs, assessments, interviews and readings
- [x] Integrate capstone and diagrams
- [x] Build dashboard and portable progress
- [x] Test Python, browser flows and preservation
- [x] Publish to master and verify Pages

## Publication evidence
- Commit c490425 matched the public portfolio homepage and all seven course files byte for byte over HTTPS.
- Chromium passed at 360 and 1366 px locally and against a local copy of those public files. Direct Chromium access to Pages failed certificate validation in the test environment.
- All 16 reading URLs returned HTTP 200. Python simulations, three Pytest checks and the LangGraph example passed.
- Live model, cloud provisioning, .NET, TypeScript and database exercises remain learner labs. No paid infrastructure was provisioned.

Run the browser regression suite with Python Playwright and Chromium installed using `python _tests/course.py http://127.0.0.1:8000/` while serving the repository root with `python -m http.server 8000 --bind 127.0.0.1`.
