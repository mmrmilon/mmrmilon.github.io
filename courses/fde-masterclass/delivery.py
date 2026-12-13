"""Six-worker offline walkthrough. Save beside platform_demo.py and run with Python 3.11+."""
from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
import json
from platform_demo import (ticket, docs, admit, validate, propose, digest, review,
                           record, trace, rollout)

# Synthetic customer clarification: day 30 is inclusive.
def planning(evidence):
    if evidence["claim"] != "refund within 30 days":
        raise ValueError("needs policy review")
    return {"limit": 30, "source": evidence["source"], "inclusive": True}

def development(requirements):
    return {"max_day": requirements["limit"], "include_limit": requirements["inclusive"]}

def database(requirements):
    return {"migration": "ALTER TABLE refunds ADD COLUMN policy_revision TEXT",
            "policy": requirements["source"]}

def code_review(change, migration, requirements):
    return (change["max_day"] == requirements["limit"]
            and change["include_limit"] is True
            and migration == database(requirements))

def eligible(days, change):
    return 0 <= days and (days < change["max_day"] or
                          (change["include_limit"] and days == change["max_day"]))

def qa_automation(change):
    expected = [(-1, False), (0, True), (29, True), (30, True), (31, False)]
    return all(eligible(day, change) == result for day, result in expected)

def pr_review(plan, change, migration, reviewed, tested):
    if not (reviewed and tested):
        raise ValueError("return to planning")
    return json.dumps(dict(plan=plan, change=change, migration=migration,
                           reviewed=reviewed, tested=tested), sort_keys=True)

def supervise(t, identity):
    if not admit(t, identity):
        raise PermissionError("tenant mismatch")
    evidence = validate(propose(t, docs), t, docs)
    if not evidence:
        raise ValueError("needs evidence")
    plan = planning(evidence)
    with ThreadPoolExecutor(max_workers=2) as pool:
        dev = pool.submit(development, plan)
        sql = pool.submit(database, plan)
        change, migration = dev.result(), sql.result()
        review_job = pool.submit(code_review, change, migration, plan)
        qa = pool.submit(qa_automation, change)
        return pr_review(plan, change, migration, review_job.result(), qa.result())

def publish(t, identity, approved, role, errors, total):
    # Rebuild from trusted fixtures before comparing the reviewed artifact.
    body = supervise(t, identity)
    if not review(t, body, approved, role):
        return "pending"
    if not record(approved, body):
        return "already recorded"
    status = rollout(errors, total)
    trace(t.key, status, 0)
    return status

if __name__ == "__main__":
    task = replace(ticket, key="PAY-9")
    artifact = supervise(task, "north")
    print("Review packet", artifact)
    grant = digest(task, artifact)  # simulated authenticated decision
    assert not qa_automation({"max_day": 29, "include_limit": True})
    assert publish(task,"north",grant,"author",0,20) == "pending"
    assert publish(replace(task,revision=2),"north",grant,"reviewer",0,20) == "pending"
    assert publish(task,"north",grant,"reviewer",2,20) == "rollback"
    assert publish(task,"north",grant,"reviewer",0,20) == "already recorded"
    print("Six-worker checks passed")
