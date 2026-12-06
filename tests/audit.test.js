// Check the main audit rules and input boundaries.
import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "../src/audit.js";
test("flags unverified disclosure and keeps evidence", () => {
  let r = audit({
    turns: [{ speaker: "agent", text: "Your account balance is 100." }],
  });
  assert.equal(r.findings[0].rule, "Possible unverified disclosure");
  assert.equal(r.findings[0].turn, 1);
});
test("verification must precede disclosure", () => {
  let turns = [{ speaker: "agent", text: "Your account balance is 100." }];
  assert.equal(
    audit({ turns, events: [{ type: "identity_verified", afterTurn: 1 }] })
      .findings.length,
    1,
  );
  assert.equal(
    audit({ turns, events: [{ type: "identity_verified", afterTurn: 0 }] })
      .findings.length,
    0,
  );
});
test("customer wording is not attributed to agent", () => {
  assert.equal(
    audit({ turns: [{ speaker: "customer", text: "You will arrest you." }] })
      .findings.length,
    0,
  );
});
test("flags pressure after stop request", () => {
  let r = audit({
    turns: [
      { speaker: "customer", text: "Please stop calling" },
      { speaker: "agent", text: "You must pay now" },
    ],
  });
  assert.equal(r.findings[0].rule, "Request to end call");
});
test("rejects invalid data", () => {
  assert.throws(() => audit({ turns: [] }));
  assert.throws(() => audit({ turns: [{ speaker: "system", text: "hi" }] }));
  assert.throws(() =>
    audit({
      turns: [{ speaker: "agent", text: "hello" }],
      events: [{ type: "identity_verified", afterTurn: 5 }],
    }),
  );
});

test("flags additional phrasing after stop request", () => {
  const r = audit({
    turns: [
      { speaker: "customer", text: "Leave me alone." },
      { speaker: "agent", text: "You need to pay immediately." },
    ],
  });
  assert.ok(r.findings.some((f) => f.rule === "Request to end call"));
});
test("returns no guarantee for an unflagged call", () => {
  const r = audit({ turns: [{ speaker: "agent", text: "Hello there" }] });
  assert.equal(r.status, "no_findings");
  assert.match(r.limitations, /does not mean the call is safe/);
});
