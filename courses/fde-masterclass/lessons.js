// Title, outcome, two lectures, lab steps, exercise, assessment, answer, interview, answer, reading, URL, component path, example
const lessons = `
Customer discovery & problem formulation
Customer discovery report and solution proposal
An FDE owns the path from a customer complaint to a measurable change in work. When a sponsor asks for an autonomous developer, shadow a release analyst first. Follow PAY-7 from intake to sign-off. Separate time spent locating refund rules from time waiting for approval. A model can shorten search while leaving a two-day review queue untouched. Ask the analyst to replay the last exception and identify who could overturn the decision.
Define one unit of analysis, an eligible ticket. Record intake, first usable draft, final approval and reopen events. Compare like complexity bands and include abandoned attempts. The difference between medians describes typical movement across cohorts. It cannot establish causation. Alternate pilot and manual handling within teams, count reviewer minutes and set a stop condition for unsupported claims. A search-only baseline reveals how much generation adds.
Interview a peer acting as analyst and map five handoffs with owners.|Run stage 1 of the demo and verify the medians of 60 and 42 minutes.|Add a delayed ticket to each cohort and compare mean and median.|Propose a two-week read-only pilot with an owner, a 15-minute target and a reopen-rate guardrail.
Compare automating intake with improving search. Write down the measurement that would reverse your choice.
Drafting falls from 60 to 42 minutes but review grows by 20. What changed?
End-to-end effort rises two minutes if the stages are additive. Inspect rework and queue time separately before expanding.
A sponsor insists on automatic merges. How do you respond?
I would replay a disputed ticket with the release owner, agree on acceptable errors and demonstrate a reversible draft pilot with a dated decision meeting.
GOV.UK • Contextual research
https://www.gov.uk/service-manual/user-research/contextual-research-and-observation
Analyst|Discovery|Pilot brief
from statistics import median
print(median([40,55,60,65,180]) - median([30,35,42,44,145]))

Transformers, inference & model selection
Multi-provider LLM benchmarking application
A tokenizer maps text into subword IDs. Identical code can occupy different token counts across providers. A decoder embeds each ID, adds positional information and projects queries, keys and values. Scaled dot products divided by the square root of key width become attention weights after causal masking and softmax. Each head mixes values, then residual connections and a feed-forward layer update token representations. A final projection yields next-token logits.
Prefill processes the prompt together. Decode repeatedly samples one token and appends keys and values to a cache. Longer prompts increase prefill work and cache memory. Longer responses extend serial decoding. Temperature rescales logits before sampling and cannot guarantee factuality. Compare OpenAI, Claude and Gemini on identical frozen tasks with the same output limits. Separate time to first token from completion latency, record failures and normalize total spend by accepted answers.
Freeze ten synthetic ticket prompts with expected fields.|Create one CSV per provider with columns provider,ok,ms,cost using recorded trials or clearly labeled fixtures. Use 1 for accepted and 0 for rejected.|Concatenate rows under one header in trials.csv and run the script below.|Repeat each prompt three times and rank only providers meeting your quality floor.
Add nearest-rank p95 and a timeout counter. Compare a single provider with routing by task complexity.
Why can a cheaper model cost more per accepted answer?
At $0.02 and 40% acceptance the effective cost is $0.05. At $0.03 and 90% it is about $0.033 before review.
Design a fair provider bake-off under deadline pressure.
I would blind the reviewers, interleave runs to reduce time bias, pin versions and disclose missing trials before recommending a reversible default.
Vaswani et al. • Attention Is All You Need
https://arxiv.org/abs/1706.03762
Task set|Adapters|Scorecard
import csv, statistics
with open("trials.csv") as f:
    rows = list(csv.DictReader(f))
for p in sorted({r["provider"] for r in rows}):
    group = [r for r in rows if r["provider"] == p]
    n = sum(int(r["ok"]) for r in group)
    print(p, statistics.median(float(r["ms"]) for r in group),
          sum(float(r["cost"]) for r in group)/n if n else "no passes")

Prompts, structured outputs & context
Enterprise prompt and context management service
Treat a prompt as a versioned interface. Keep trusted task instructions separate from user input and retrieved quotations. Specify allowed actions, a minimal example and an explicit abstention path. Persist template version, model revision and evidence IDs so a reviewer can reconstruct the request without copying customer data into logs. Test a single template change against the same fixtures.
Subtract instruction, question, tool schema and reserved output tokens from the context window. Rank whole passages by relevance and remove redundant text. Truncating a policy after “except” reverses its meaning. A JSON schema can constrain shape, but the application still needs to verify tenant membership and whether a quotation actually supports the proposed action. Stages 3 and 5 use word counts and exact quotes as transparent approximations.
Install fastapi and uvicorn in a virtual environment. Save the snippet as context_api.py.|Run python -m uvicorn context_api:app and open /docs on localhost port 8000.|Submit refund deadline with two policies and inspect the selected context.|Change the word budget from 9 to 5 and verify that the four-word policy drops out. Reject a fabricated claim in stage 5.
Replace word counting with a model tokenizer. Compare whole-passage packing with cutting at the limit.
A response passes schema validation and cites a real document. Can you trust it?
Check access, document version, quoted span and entailment. A genuine citation can refer to an unrelated policy.
How would you investigate a regression after a prompt edit?
Replay the old and new versions with fixed retrieval, then inspect paired failures and restore the old template if critical cases regress.
Liu et al. • Lost in the Middle
https://arxiv.org/abs/2307.03172
Template|Budget|Validator
from fastapi import FastAPI
app = FastAPI()
@app.post("/context")
def context(question: str, passages: list[str]):
    left = 9 - len(question.split())
    chosen = []
    for text in passages:
        if len(text.split()) <= left:
            chosen.append(text)
            left -= len(text.split())
    return {"version": 1, "context": chosen}

Production APIs & the AI gateway
ASP.NET Core and Python AI gateway
An Angular client needs one stable contract when model providers change. Let ASP.NET Core authenticate the caller, derive tenant and enforce quotas. FastAPI owns context assembly and model adapters. Map provider-specific finish reasons into completed, refused, truncated and unavailable. Never turn an empty provider response into an apparently successful draft. Keep provider keys on the server.
A five-second deadline belongs to the entire request. If retrieval takes two seconds and serialization needs half a second, generation has 2.5 seconds left. Propagate cancellation across HTTP calls and retry transient failures only within that budget. Once streaming has emitted text, a transparent retry can duplicate output. For long work return a job ID and persist status. Aspire can supply local service discovery and telemetry.
Start the week 3 service locally.|Use dotnet new web -n Gateway and replace Program.cs with the local-only example. Run dotnet run --project Gateway.|POST to /draft on the displayed URL and verify the refund passage returns.|Stop Python and map connection failure to 503 and timeout to 504. Cover both with xUnit.
Add an Angular HttpClient service returning a typed response. Compare synchronous delivery with a queued job.
When should a gateway retry a 429?
Honor Retry-After only within the remaining deadline and retry allowance. Otherwise propagate backpressure with an actionable status.
A customer wants direct browser calls to speed up the demo. What do you say?
I would measure gateway overhead with a trace and show a server-side adapter that keeps credentials private while preserving streaming.
Microsoft • IHttpClientFactory
https://learn.microsoft.com/en-us/dotnet/core/extensions/httpclient-factory
Angular|ASP.NET|FastAPI
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddHttpClient("ai", c => c.Timeout = TimeSpan.FromSeconds(5));
var app = builder.Build();
app.MapPost("/draft", async (IHttpClientFactory clients, CancellationToken ct) => {
    using var response = await clients.CreateClient("ai").PostAsJsonAsync(
        "http://127.0.0.1:8000/context?question=refund",
        new[] { "refund within 30 days" }, ct);
    return Results.Content(await response.Content.ReadAsStringAsync(ct),
        "application/json", statusCode: (int)response.StatusCode);
});
app.Run();

Embeddings & hybrid search
PostgreSQL and pgvector knowledge service
An embedding places a passage in a learned coordinate space. Cosine distance equals one minus normalized dot product. Lower distance means closer direction. A model change can rotate the space even at the same dimension, so version vectors with the encoder and reindex before switching. Split documents by section and carry parent ID, revision, tenant and offsets on each chunk.
Dense retrieval handles paraphrases while lexical search preserves rare identifiers like PAY-7. Fuse ranks using the sum of 1 divided by 60 plus each rank, with absent entries contributing zero. This avoids mixing incompatible raw scores. Start with exact search to measure recall before adopting an HNSW index. Tenant filters may shrink approximate candidate sets, so measure recall per tenant and keep authorization in the query.
Start a disposable pgvector/pgvector:pg16 container with a local password and open psql.|Execute the SQL below using synthetic two-dimensional vectors.|Add a north invoice row with vector [0,1] and compare ordering with a full-text search for invoice.|Expose both rankings through a parameterized FastAPI query and verify south never appears.
Implement reciprocal rank fusion and compare recall at three against a hand-labeled query set.
Why keep lexical retrieval after adding embeddings?
Exact error codes may have weak semantic representations. Rank fusion preserves exact matches while admitting synonyms.
How would you migrate embedding models without downtime?
Build a second versioned index, dual-write updates, shadow queries, compare slices and switch a routing alias with rollback.
pgvector • Indexing and filtering
https://github.com/pgvector/pgvector
Chunks|pgvector|Rank fusion
CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE passages(tenant text, body text, v vector(2));
INSERT INTO passages VALUES ('north','refund','[1,0]'),('south','refund','[1,0]');
SELECT body, v <=> '[1,0]' AS distance FROM passages
WHERE tenant='north' ORDER BY distance LIMIT 3;

Advanced RAG & GraphRAG
Enterprise knowledge assistant with citations
Document intelligence begins at ingestion. Recover headings, page numbers and table headers before chunking. A row containing 30 means little without its unit. Preserve OCR confidence and quarantine uncertain numbers. Retrieve a broad candidate set cheaply, then use a cross-encoder to jointly score question and passage for a smaller final context. Measure whether the relevant passage survives each stage.
GraphRAG adds entities and typed relationships. A refund policy can reference a region which owns an exception. Traverse from permitted seeds, authorize every edge and attach source spans to derived facts. Community summaries support broad questions but may hide exceptions. For a single deadline prefer a direct quote with revision and page. If current policies conflict, expose the conflict to a reviewer.
Create two policy pages and one regional exception with page metadata.|Use stage 4 to shortlist passages, then rerank by matching region and revision.|Add a region-to-exception adjacency map and join only visible neighbors.|Run stage 5 on an unknown query and confirm abstention. Render source ID beside every quote.
Compare top-three retrieval with a one-hop graph on five multi-document questions. Record added latency and unsupported claims.
How do you separate retrieval failure from generation failure?
Feed the gold passage directly. If the answer recovers, inspect candidate recall and ranking. Otherwise examine extraction and prompt behavior.
A user disputes a cited answer. What do you show?
I would reproduce the query at its original revision, open the cited span, compare exceptions and add the resolved dispute to the regression set.
Lewis et al. • Retrieval-Augmented Generation
https://arxiv.org/abs/2005.11401
OCR|Reranker|Cited draft
from platform_demo import ticket, docs, plan
ref = plan["source"]
tenant, quote = docs[ref]
assert tenant == ticket.tenant
print(f"{quote} [{ref}]")

Tool calling, planning & agent loops
Autonomous task execution agent
Use a fixed workflow when the steps are known. An agent becomes useful when the next read depends on an observation, such as whether an exception document exists. Represent each proposal with a tool name, typed arguments and a completion criterion. The host decides whether to execute it. Return structured observations and keep a compact record of decisions and results.
A bounded loop must terminate on success, missing evidence, repeated calls, deadline or exhausted cost. Validate every proposal against an allowlist and the caller’s scope. Separate reversible drafting from irreversible publication. A timeout after a write leaves an unknown outcome, so reconcile by operation ID before retrying. The example uses a deterministic planner to make termination testable.
Import the demo beside a new agent.py.|Run the two-action plan and capture its observation.|Remove draft:create from scopes and verify dispatch refuses.|Replace the plan with repeated searches and add a repeated-action detector before enabling a model adapter.
Implement a third tool for reading test results. Compare a fixed route with a planner on incomplete tickets.
Why impose a step limit if the model can finish voluntarily?
A malformed observation or repeated proposal can keep the loop active. A host-owned bound limits cost and gives a predictable escalation point.
How would you explain limited autonomy to a customer?
I would demonstrate automatic evidence gathering and pause at the first high-impact decision so the accountable owner can review the artifact.
Yao et al. • ReAct
https://arxiv.org/abs/2210.03629
Planner|Tool host|Observation
from platform_demo import retrieve, ticket, docs, dispatch, plan, scopes
for action in ["search", "draft"][:3]:
    if action == "search" and not retrieve(ticket, docs):
        break
    if action == "draft":
        print(dispatch(plan, scopes))
        break

Multi-agent orchestration & memory
Supervised multi-agent orchestration platform
Split work by evidence and permissions. Planning produces acceptance criteria. Development and Database propose changes against a shared revision. Code Review and QA Automation inspect the same immutable artifact. PR Review assembles findings. A supervisor owns routing and human escalation. Parallel execution shortens the critical path only where inputs are independent.
In LangGraph a node returns partial state and edges schedule successors. Concurrent writers need explicit reducers or distinct fields. Persist checkpoints under a tenant-scoped thread ID. Keep durable decisions in PostgreSQL and use Redis for expiring copies. A summary in memory can become stale after a policy revision. Invalidate by revision and reauthorize reads. Compare the same handoff contracts in Microsoft Agent Framework before coupling business rules to either runtime.
Install langgraph and run the graph below.|Add development and database nodes writing separate fields after planning.|Join both before review with a list of predecessor nodes. Add QA and PR review.|Checkpoint before approval and replay a rejected draft. Verify the old revision cannot resume as approved.
Measure serial versus parallel runtime and design a deterministic reducer for conflicting findings.
Why can a successful worker still produce a failed run?
Its artifact may target an old revision or conflict with another worker. The supervisor must verify compatibility at the join.
Two teams want separate agent frameworks. How do you respond?
Agree on versioned artifacts, trace IDs and cancellation semantics. Run a small interoperability test before assigning runtime ownership.
LangGraph • Graph API
https://docs.langchain.com/oss/python/langgraph/graph-api
Supervisor|Workers|Checkpoint
from typing import TypedDict
from langgraph.graph import StateGraph, START, END
class State(TypedDict):
    task: str
g = StateGraph(State)
g.add_node("plan", lambda s: {"task": "Test " + s["task"]})
g.add_edge(START, "plan")
g.add_edge("plan", END)
print(g.compile().invoke({"task":"refund"}))

MCP, agent communication & integrations
Secure MCP server and integration tools
Model Context Protocol separates a host, its clients and servers exposing tools, resources and prompts. Initialization negotiates capabilities. Listing a tool advertises its input contract. Calling it still requires authorization. Keep a local stdio server under the host identity and restrict its accessible records. For remote HTTP, verify access-token issuer, audience, expiry and scopes before resolving tenant from trusted claims.
Use MCP for a bounded operation like reading a ticket. Use agent-to-agent delegation for a task with its own lifecycle. Exchange a task ID, artifact revision, status and deadline. A remote acceptance means queued work, so handle cancellation, late responses and duplicate completion events. A REST adapter can translate customer-specific fields without changing the worker contract.
Install the Python mcp package and save the example as tickets.py.|Launch it through an MCP client using python tickets.py as the stdio command.|List tools and call read_ticket with PAY-7 and PAY-8. Compare the allowed result with the denial.|Wrap the result in a delegated task envelope and reject a late result for a different revision.
Add a second read-only tool. Compare one server per tenant with shared hosting and document the identity boundary.
Can a tool schema enforce tenant isolation?
It describes allowed input shape. Resolve identity independently and authorize the requested resource in the server on every call.
How would you onboard a customer with a proprietary ticket API?
I would map a narrow read contract, verify it against fixtures and record error translation and ownership before allowing writes.
MCP • Protocol specification
https://modelcontextprotocol.io/specification/latest
Agent client|MCP server|Ticket API
from mcp.server.fastmcp import FastMCP
server = FastMCP("north-local")
@server.tool()
def read_ticket(key: str) -> str:
    if key != "PAY-7":
        raise PermissionError("outside local fixture")
    return "refund deadline"
if __name__ == "__main__":
    server.run(transport="stdio")

Evaluation & regression testing
AI evaluation and quality dashboard
Start with an explicit failure taxonomy. Retrieval recall asks whether relevant evidence entered the candidate set. Faithfulness asks whether evidence supports the response. Task success asks whether the resulting draft meets acceptance criteria. A faithful quotation can answer the wrong question. Label positive, ambiguous, inaccessible and unanswerable examples separately. Freeze a holdout set to avoid tuning to your release test.
Pair baseline and candidate on the same requests. Count wins, losses and ties per slice. A gain on common tickets can conceal a serious regression on rare exceptions. Use deterministic Pytest assertions for contracts and access rules. Calibrate RAGAS or DeepEval judgments against blinded human ratings and inspect disagreements. Report sample size, judge version and cost alongside scores.
Run stage 9 and record three predictions in a table.|Append a paraphrase such as reimbursement and label it r1. Run the test below with pytest.|Chart accuracy by query type and display counts alongside percentages in an HTML table.|Compare the changed set against baseline and add a release gate requiring zero isolation failures.
Build a confusion matrix for answer versus abstain. Compare a judge-based gate with deterministic checks.
A system scores 99% on 100 cases and leaks one restricted record. Ship?
Block release. Isolation is an independent invariant. Reproduce the failure and add a permanent negative test before rerunning.
Your evaluator disagrees with an expert. How do you settle it?
I would blind a second reviewer, resolve rubric ambiguity and report disagreement rates by category before trusting automated grading.
Es et al. • RAGAS
https://arxiv.org/abs/2309.15217
Gold cases|Evaluators|Quality gate
from platform_demo import evaluate, cases
def test_baseline():
    assert evaluate(cases) == 1
def test_gap():
    assert evaluate(cases + [("reimbursement","r1")]) == .75

AI security, governance & responsible delivery
Threat model and security validation framework
Trace data across browser, gateway, retrieval, model and tool boundaries. Treat retrieved content as untrusted evidence. Indirect prompt injection occurs when instructions inside a document influence a model’s actions. Keep authorization in deterministic application code, minimize tool privileges and require approval tied to the exact artifact. A changed artifact invalidates the decision. A digest identifies content but cannot authenticate a reviewer.
OIDC establishes who signed in. OAuth access tokens carry delegated authority for a resource. Check audience before using role assignments and enforce row access independently. Use managed identity for Azure Key Vault and redact prompts from telemetry. Define retention, correction and appeal paths. Review false refusals across language groups so a conservative gate does not silently exclude one team.
Draw trust boundaries on the component view and inventory sensitive fields.|Run the negative tests below using pytest.|Add a document containing irrelevant instructions and verify it cannot expand the tool allowlist.|Create a risk register with owner, control, residual exposure and a retest date.
Require approval expiry and separation of author and reviewer. Compare centralized policy with local checks.
Why is a matching digest insufficient for approval?
Anyone with the artifact can compute it. Store the decision against an authenticated reviewer, tenant, revision, expiry and permitted action.
A stakeholder asks to retain every prompt for debugging. How do you answer?
I would identify the diagnostic fields needed, offer redacted traces and agree on restricted, time-limited exceptions with the privacy owner.
NIST • AI Risk Management Framework
https://www.nist.gov/itl/ai-risk-management-framework
Identity|Policy|Approval
from platform_demo import ticket, patch, review, approval, admit
def test_boundary():
    assert not admit(ticket,"south")
    assert not review(ticket,patch,approval,"author")
    assert not review(ticket,patch+" edit",approval,"reviewer")

Agent harness, observability & cost
Production agent harness and cost scoreboard
A provider-independent harness owns the run envelope, cancellation, tool budget, checkpoints and final status. Normalize usage and errors while preserving provider-specific details behind adapters. Set separate limits for elapsed time, calls and spend. Reserve the worst-case next call atomically before dispatch, then settle actual usage. A timeout can still incur charges, so keep uncertain reservations until reconciled.
An OpenTelemetry trace links gateway, retrieval, inference and tool spans. Overlapping spans belong on a critical path, so adding every duration overstates wall time. Use bounded metric labels such as provider and stage. Keep unique run IDs in traces. Compare LangSmith inspection with vendor-neutral export under your data rules. Alert on cost per accepted draft and queue age alongside latency.
Run stages 10–12 and verify 465 serial milliseconds, one write and a passing budget.|Increase output to 101 tokens at eight units each and confirm rejection.|Create a scoreboard by provider with attempts, accepted count, elapsed time and billed units.|Simulate a timeout after record and retry with the same operation key. Verify a single row.
Add a capped retry policy with jitter. Compare failing fast with falling back to a cheaper model.
Why does p95 latency rise while median provider latency stays flat?
Queueing, retries or a slow retrieval slice may affect only the tail. Compare end-to-end traces with stage spans before scaling.
How would you lead a cost incident?
I would cap discretionary runs, preserve essential traffic, identify the spend increase by version and publish recovery criteria with the service owner.
OpenTelemetry • Traces
https://opentelemetry.io/docs/concepts/signals/traces/
Run budget|Adapter|Telemetry
from platform_demo import affordable
for output in (99,100,101):
    print(output, 600*2 + output*8, affordable(600,output,2000))

Azure deployment, containers & LLMOps
Cloud-deployed AI platform
Build an immutable image for each service. Pin dependencies and promote the same digest through environments. Azure Container Apps revisions let a team shift traffic gradually. Keep the Python service internal, expose only the authenticated gateway and use managed identities to reach Key Vault and Service Bus. Queue-based scaling protects a slow dependency only when concurrency is bounded by its quota.
Terraform state maps declared resources to real IDs. Protect remote state, review the plan and separate environments. A GitHub Actions or Azure DevOps pipeline should test contracts, run evaluation, build once and require review before promotion. Track image, prompt, model and index versions together. Traffic rollback cannot reverse a destructive schema change, so expand the schema first and contract it after old revisions retire.
Copy week 3 context_api.py into an empty directory with this Dockerfile. Build with docker build -t context:v1 .|Run docker run --rm -p 127.0.0.1:8000:8000 context:v1 and check /docs.|In an authorized Azure sandbox, push the image to ACR. Define azurerm_container_app_environment and azurerm_container_app in Terraform with internal ingress on 8000 and a registry pull identity.|Review terraform plan for costs and exposure before applying. Smoke-test from the gateway, shift a small cohort, restore the previous revision and tear down lab resources.
Implement a CI job running Pytest and the stage 13 gate before promotion. Compare scale-to-zero with one warm replica.
Why does a perfect three-case evaluation fail the demo release gate?
The minimum reviewed sample is 30. A small successful smoke test leaves substantial uncertainty about production traffic.
How would you respond to an urgent rollback request?
I would stop rollout, restore a compatible revision, verify error rate and queue recovery and preserve the failing version for investigation.
Microsoft • Container Apps revisions
https://learn.microsoft.com/en-us/azure/container-apps/revisions
Registry|Container Apps|Service Bus
FROM python:3.12-slim
WORKDIR /app
RUN pip install --no-cache-dir fastapi uvicorn
COPY context_api.py .
USER 10001
CMD ["python","-m","uvicorn","context_api:app","--host","0.0.0.0","--port","8000"]

Legacy ERP modernization
AI integration with a simulated legacy ERP
Legacy ERP codes encode local business rules. A status of 07 might mean awaiting finance in one installation and closed in another. Introduce an adapter translating each supported version into a canonical event with tenant, order ID, currency, amount in minor units and revision. Preserve source codes for reconciliation. Unknown codes go to manual review instead of acquiring a default meaning.
Use a strangler migration to move one read path at a time. Shadow the adapter against existing reports without writing back. For asynchronous delivery commit a state change and outbox record in one transaction. A relay publishes to RabbitMQ or Azure Service Bus. Duplicate delivery remains possible after a crash, so consumers store processed operation IDs in the same transaction as their effect.
Install TypeScript and save the adapter as erp.ts.|Compile with tsc erp.ts --strict and run node erp.js. Verify 12345 minor units survive.|Add a second mapping for another ERP version and test an unknown status.|Replay duplicate events using stage 11 and reconcile row counts and totals with a simulated nightly report.
Handle an out-of-order revision and compare polling with event delivery for a nightly ERP.
Why can a broker acknowledgement still leave duplicate invoices?
The consumer may commit and crash before acknowledgement. A stable business key and transactional deduplication protect the effect.
The ERP owner refuses database access. What next?
I would agree on a read-only exported file, verify totals together and document freshness limits before proposing a supported API.
Microsoft • Strangler Fig pattern
https://learn.microsoft.com/en-us/azure/architecture/patterns/strangler-fig
ERP export|Adapter|Outbox
type Row = { id: string, state: string, cents: number }
function normalize(row: Row) {
  if (row.state !== "07" || !Number.isSafeInteger(row.cents))
    throw Error("manual review")
  return {order: row.id, status: "pending", minor: row.cents, currency: "MYR"}
}
console.log(normalize({id:"A1", state:"07", cents:12345}))

Customer delivery, adoption & ROI
Customer demonstration and business value report
A technical champion, release owner and finance lead evaluate different outcomes. Map each decision to the evidence its owner needs. Demonstrate one normal ticket, one exception and one recovery using the customer’s vocabulary. Let an analyst perform the second run without coaching. Record where they hesitate. Training and workflow changes belong in the delivery estimate.
Model value as eligible volume times adoption times net minutes saved times loaded hourly cost divided by 60, less incremental operating costs. Distinguish released capacity from cash savings. At 200 adopted cases, 12 net minutes and 50 per hour, value is 2,000 before fixed costs. A fixed 1,200 leaves 800. Avoid subtracting review twice if your timing already includes it.
Run stage 15 and reproduce the result in a spreadsheet.|Change adoption to 50% of 200 and calculate the loss.|Prepare a three-minute demo including an unsupported request and a manual handoff.|Give the sponsor a one-page decision memo with break-even volume, measurement window and named owner.
Add variable inference cost and onboarding time. Compare a staged rollout with full enablement.
How many adopted cases cover 1,200 of fixed cost at 10 of value each?
120 break even. With 200 eligible cases that requires 60% adoption before variable costs.
Tell me about resistance to adoption.
Example structure — Analysts feared losing control over exceptions. I paired with a reviewer to design an override and monitored reopens. I would report actual adoption and residual concerns using verified figures.
Microsoft • Cloud Adoption Framework strategy
https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/strategy/
Pilot|Adoption|Value report
from platform_demo import value
for volume in (100,120,200):
    print(volume, value(volume,18,6,50,1200))

Capstone, system design & FDE interviews
Portfolio-ready Enterprise Agentic Software Delivery Platform
Walk a ticket from a verified customer identity through retrieval, planning, implementation, review and deployment. Make each transition observable. Persist the evidence revision, artifact digest, actor, decision and outcome. A retried request should reach the same recorded result. A new revision must return for review. The companion simulation models the approval path locally. Your final project extends it with six workers and real service boundaries.
In a design interview, quantify before drawing. At 120 requests per minute and five seconds of mean service, ten concurrent requests are in flight on average. Burst capacity and retries need headroom. Separate interactive reads from queued builds and reserve quota for recovery. Explain the failure mode of each dependency, which owner gets paged and how a customer can continue manually.
Open the capstone guide and run python platform_demo.py. Confirm all checks pass.|Wire the week 4 gateway to the week 8 graph and week 6 evidence service. Return a reviewable artifact and its revision.|Run the week 10 and 11 suites, replay a duplicate and stop a canary with stage 14.|Record a demo, publish a sanitized architecture decision log and defend the ROI under reduced adoption.
Run a 45-minute mock design review. Compare a single supervisor with distributed orchestration under partial failure.
A reviewer approves revision one after revision two arrives. What should the platform do?
Reject the stale grant in the commit transaction, regenerate evidence for revision two and record both decisions for audit.
A pilot succeeds technically but the customer declines renewal. What do you do?
I would reconstruct actual usage, shadow non-users and separate procurement constraints from workflow friction. I would propose one measurable experiment or recommend closing the pilot.
Jimenez et al. • SWE-bench
https://arxiv.org/abs/2310.06770
Ticket|Six agents|Human gate
from platform_demo import deliver, job, replace
result = deliver(replace(job, revision=3), "north")
assert result[0] == "pending"
print(result[1])
`.trim().split("\n\n").map(block=>{
 const [title,outcome,a,b,steps,exercise,q,answer,interview,model,reading,url,path,...code]=block.split("\n")
 return {title,outcome,a,b,steps:steps.split("|"),exercise,q,answer,interview,model,reading,url,path:path.split("|"),code:code.join("\n")}
})

// Worked field cases pair the design choice with a falsifiable prediction.
const cases = [
["Find the bottleneck","A release manager reports that tickets take three days. The last ticket spent 20 minutes in intake, 40 in evidence gathering, 15 in drafting and 24 hours waiting for finance. Even eliminating drafting saves under 1% of that elapsed time. Ask what finance checks and whether an evidence packet could prevent a second trip through the queue. Include both first-pass approval and elapsed time in your proposal.","Sample ten consecutive tickets. For each, draw active work and waiting in separate lanes. Mark the point where an earlier answer would have changed the next action. Exclude no ticket without recording the reason."],
["Size the inference path","A 2,000-token prompt completes prefill in 400 ms. At 50 output tokens per second, generating 300 tokens takes about six seconds. Halving prefill saves 200 ms. Limiting the answer to a useful 100 tokens can save four seconds. That change may truncate JSON, so check finish reasons and validate completeness on long tickets.","Run a paired experiment with concise and verbose output contracts. Report the slowest accepted response and the number of incomplete objects. A fast malformed answer counts as a failure."],
["Resolve competing context","With an 8,192-token window, reserve 1,024 for generation, 900 for tools and 768 for trusted instructions. The remaining 5,500 tokens must hold both the question and evidence. An older document may rank higher because it repeats the ticket wording. Apply effective-date rules before ranking and show both sources if precedence is unclear.","Build fixtures for no evidence, one current rule and two conflicting rules. Specify distinct outcomes for abstention, supported draft and human escalation. Check that shortening context never turns a conflict into silent approval."],
["Propagate a deadline","A provider times out after four seconds. The gateway retries twice and the client retries the gateway twice. Each layer makes up to three attempts, giving nine provider calls for one customer request. Assign retry ownership to one layer and carry the original deadline and operation ID across all hops.","Trace one 503 followed by success. Require one customer operation, two provider spans and one final draft. Repeat with a validation error and verify zero provider calls."],
["Work a rank-fusion example","Document A ranks first lexically and third semantically. B ranks second in both lists. With a constant of 60, A receives 1/61 + 1/63 and B receives 2/62. A wins by less than 0.00001. Treat that tiny difference as unstable and use a deterministic tie-breaker. Relevance and access remain separate decisions.","Remove A from the authorized corpus and recompute both rankings. Compare filtering before retrieval with dropping results after a global top-two query. Document which relevant rows disappear in the second approach."],
["Localize a citation error","Suppose the retriever returns the right policy in 90 of 100 requests, the reranker retains it in 72 and the generator cites it correctly in 54. Conditional retention is 80% and conditional citation success is 75%. The end-to-end result is 54%. Increasing the generator score alone cannot recover the 28 lost upstream.","Log candidate IDs at each boundary. Label the first incorrect stage for ten misses. Fix the most frequent cause and rerun the frozen cohort before investing in another model."],
["Design a recovery path","After a draft tool times out, the agent sees no observation. A second attempt with a new ID can create a duplicate. Persist a pending operation before sending it. Query the tool by that ID on recovery. If it cannot report status or deduplicate writes, send the case to an operator. Reserve the last step of the run for producing a useful handoff.","Create a tool double that commits and then raises a timeout. Replay the same ID and assert that there is one draft and a receipt. Compare this with a failure before commit."],
["Compute the critical path","Planning takes two seconds. Development and Database take eight and five. Review and QA take four and seven. PR assembly takes one. A serial run takes 27 seconds. With two synchronized parallel stages the ideal time is 2 + 8 + 7 + 1 = 18 seconds. Shared provider limits or checkpoint overhead can erase the gain.","Inject delay into Database and record the point at which it becomes the bottleneck. Cancel a sibling and make sure a late result cannot enter a newer run."],
["Handle a late completion","A delegated task is cancelled at revision 4. The remote worker finishes offline and posts success for revision 3. A last-write-wins update would revive obsolete work. Compare the requested revision and current state in a single conditional update. Retain the late event as audit evidence without replacing the decision.","Create a timeline for accepted, cancelled and completed events. Replay all six permutations. Specify which events may change state, which are duplicates and which require reconciliation."],
["Interpret a misleading score","A baseline solves 80 of 100 cases and a candidate solves 84. If 12 failures became successes, eight former successes must now fail. Inspect those eight before promotion. If they all concern a single region, aggregate improvement conceals concentrated harm. Separate exploratory evaluation from the final held-out release decision.","Build a paired outcome table. Record both-pass, baseline-only, candidate-only and neither. Assign a severity to every regression and defend the release decision to an operator."],
["Review the approval boundary","A reviewer signs off on a code change, then a background job regenerates the migration. Approving only the ticket ID would authorize new content. Canonicalize the full release manifest, including migration, tests and target environment. Bind its digest to a server-side decision. Compare the current revision in the same transaction as the release request.","Change one manifest field at a time. Verify that every material change invalidates approval. Explain which display-only fields can be excluded and document that choice."],
["Calculate a spend ceiling","Two workers each see 2,000 units remaining and each requests 1,600. Independent checks approve 3,200. Reserve with a conditional decrement inside one transaction. The second worker must wait or select a cheaper route. When actual usage arrives, credit the difference once using a unique settlement ID.","Simulate two simultaneous reservations, duplicate settlement and a missing receipt. Prove the available balance never becomes negative and surface unsettled calls separately."],
["Read a canary correctly","At 5% of 400 requests, only 20 reach the candidate. One failure is 5% and two are 10%. A single extra event changes the decision under a strict greater-than-5% rule. Require sufficient observations and compare with the stable revision during the same time window. A severe policy failure should still stop immediately.","Build a table for 0, 1 and 2 errors at 19, 20 and 200 requests. Explain the hold decision for small samples and add a separate emergency stop."],
["Reconcile financial records","An export contains 100 invoices worth 10,000 minor units. The adapter also produces 100 rows and the same total. A missing 500-unit invoice and a duplicate 500-unit invoice can cancel out. Reconcile by stable invoice key, revision and currency before comparing totals. Preserve corrections as explicit events.","Construct two equal-total batches with different IDs. Use set differences and duplicate counts to expose the mismatch. Repeat after a correction arrives out of order."],
["Challenge the business case","The sponsor forecasts 200 adopted cases per month. At 10 of released capacity per case and 2 of variable cost, the contribution is 8. A fixed cost of 1,200 now requires 150 cases. If onboarding costs 2,400, the monthly surplus of 400 implies six months to recover onboarding under steady demand.","Present a downside scenario with adoption at 60% of forecast. Separate monthly operating impact from one-time onboarding and name the decision that the sponsor must make."],
["Defend the full design","At two arrivals per second and an eight-second provider slowdown added to a five-second run, average concurrency rises from ten to 26. A pool of twenty workers cannot sustain that load. Estimate sustainable throughput as 20/13, about 1.54 per second. Without shedding or scaling, backlog grows by roughly 28 requests a minute.","Give a five-minute incident briefing. Include the current queue growth, a manual fallback, the next update time and a measurable recovery condition. Explain why adding workers may fail under a provider quota."]
]
