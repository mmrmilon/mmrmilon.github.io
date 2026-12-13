"""Enterprise Agentic Software Delivery Platform • Python 3.10+, offline simulation."""
# Stage 1
from statistics import median
before = [40, 55, 60, 65, 180]
pilot = [30, 35, 42, 44, 145]
print("Median minutes saved", median(before) - median(pilot))

# Stage 2
from dataclasses import dataclass

@dataclass(frozen=True)
class Ticket:
    tenant: str
    key: str
    request: str
    revision: int

ticket = Ticket("north", "PAY-7", "refund deadline", 1)
def admit(t, identity):
    return bool(t.key.strip() and t.request.strip() and t.tenant == identity
                and t.revision > 0)

assert admit(ticket, "north") and not admit(ticket, "south")
print("Accepted", ticket.key)

# Stage 3
def pack(question, passages, budget=9):
    remaining = budget - len(question.split())
    if remaining < 0:
        raise ValueError("question too long")
    chosen = []
    for passage in passages:
        size = len(passage.split())
        if size <= remaining:
            chosen.append(passage)
            remaining -= size
    return chosen

print("Context", pack(ticket.request, ["refund within 30 days", "manual review required for exceptions"]))

# Stage 4
docs = {"r1": ("north", "refund within 30 days"),
        "r2": ("south", "refund deadline 60 days"),
        "r3": ("north", "invoice due tomorrow")}

def retrieve(t, corpus):
    terms = set(t.request.lower().split())
    hits = [(len(terms & set(body.lower().split())), key)
            for key, (tenant, body) in corpus.items() if tenant == t.tenant]
    return [key for score, key in sorted(hits, reverse=True) if score]

hits = retrieve(ticket, docs)
assert hits == ["r1"]
print("Sources", hits)

# Stage 5
import json

def propose(t, corpus):
    ids = retrieve(t, corpus)
    bodies = [corpus[i][1] for i in ids]
    context = pack(t.request, bodies)
    if not context:
        return None
    ref = ids[bodies.index(context[0])]
    return json.dumps(dict(action="draft", source=ref, claim=context[0]))

def validate(raw, t, corpus):
    try:
        obj = json.loads(raw)
        if (isinstance(obj, dict) and set(obj) == {"source","action","claim"}
            and obj["action"] == "draft" and obj["source"] in retrieve(t, corpus)
            and obj["claim"] == corpus[obj["source"]][1]):
            return obj
    except (ValueError, TypeError):
        pass
    return None

raw = propose(ticket, docs)
plan = validate(raw, ticket, docs)
assert plan and not validate("{}", ticket, docs)
print("Grounded", plan)

# Stage 6
def draft(spec):
    return "Acceptance test • " + spec["claim"]

def dispatch(spec, scopes):
    if spec["action"] != "draft" or "draft:create" not in scopes:
        raise PermissionError("draft scope required")
    return draft(spec)

scopes = {"draft:create"}
patch = dispatch(plan, scopes)
print(patch)

# Stage 7
edges = {("new","draft"): "pending", ("pending","approve"): "ready",
         ("pending","reject"): "closed", ("ready","record"): "done"}

def advance(state, event):
    if (state,event) not in edges:
        raise ValueError("illegal transition")
    return edges[state,event]

state = advance("new","draft")
assert ("new","record") not in edges
print("Review", state)

# Stage 8
from hashlib import sha256

def digest(t, artifact):
    payload = json.dumps([t.tenant, t.key, t.revision, artifact])
    return sha256(payload.encode()).hexdigest()

def review(t, artifact, approved_hash, role):
    return role == "reviewer" and approved_hash == digest(t, artifact)

approval = digest(ticket, patch)
assert review(ticket, patch, approval, "reviewer")
assert not review(ticket, patch+"!", approval, "reviewer")
print("Approved", approval[:8])

# Stage 9
from dataclasses import replace
cases = [("refund","r1"), ("invoice","r3"), ("holiday",None)]

def evaluate(samples):
    correct = 0
    for query, expected in samples:
        t = replace(ticket, request=query)
        result = validate(propose(t, docs), t, docs)
        actual = result["source"] if result else None
        correct += actual == expected
        print(query, actual, expected)
    return correct / len(samples)

score = evaluate(cases)
print("Accuracy", score)

# Stage 10
events = []
def trace(run, stage, ms):
    events.append(dict(run=run, stage=stage, elapsed_ms=ms))

trace("demo", "search", 45)
trace("demo", "generate", 420)
print("Serial ms", sum(e["elapsed_ms"] for e in events))

# Stage 11
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE drafts (id TEXT PRIMARY KEY, body TEXT)")
def record(key, body):
    with db:
        return db.execute("INSERT INTO drafts VALUES (?,?) ON CONFLICT(id) DO NOTHING",
                          (key,body)).rowcount

print("Writes", record(approval,patch), record(approval,patch))

# Stage 12
def affordable(prompt, output, remaining):
    if min(prompt, output, remaining) < 0:
        return False
    return prompt * 2 + output * 8 <= remaining

print("Within budget", affordable(600,100,2000))

# Stage 13
def release(baseline, candidate, isolation_failures, reviewed):
    return (0 <= baseline <= candidate <= 1 and isolation_failures == 0
            and reviewed >= 30)

print("Promote", release(.9,score,0,len(cases)))

# Stage 14
def rollout(errors, total):
    if total < 20:
        return "hold"
    return "rollback" if errors / total > .05 else "continue"

print("Canary", rollout(2,20))

# Stage 15
def value(volume, saved, review_time, rate, fixed):
    return volume * (saved - review_time) * rate / 60 - fixed

print("Monthly net", value(200,18,6,50,1200))

# Stage 16
def deliver(t, identity, grant=None, role="", enabled=True):
    if not enabled or not admit(t, identity):
        return "blocked"
    spec = validate(propose(t,docs),t,docs)
    if not spec:
        return "needs evidence"
    body = dispatch(spec, scopes)
    status = advance("new","draft")
    if not review(t,body,grant,role):
        return status, body, digest(t,body)
    status = advance(status,"approve")
    count = record(grant,body)
    trace(t.key,"record",0)
    return advance(status,"record"), count

job = replace(ticket,key="PAY-8")
pending, preview, token = deliver(job,"north")
assert pending == "pending"
assert deliver(job,"south") == "blocked"
assert deliver(replace(job,request="unknown"),"north") == "needs evidence"
assert deliver(replace(job,revision=2),"north",token,"reviewer")[0] == "pending"
assert deliver(job,"north",token,"reviewer",False) == "blocked"
assert deliver(job,"north",token,"reviewer") == ("done",1)
assert deliver(job,"north",token,"reviewer") == ("done",0)
print("Capstone checks passed")
