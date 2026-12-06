// These phrases are a small starting point, not a complete safety policy.
const patterns = {
  disclosure:
    /\b(account balance|account number|outstanding balance|your balance|you owe)\b/i,
  end: /\b(stop calling|end (the|this) call|hang up|do not call|don't call|goodbye|leave me alone|i want to end this call|please stop)\b/i,
  pressure:
    /\b(must pay|pay (right )?now|you have to pay|or else|we will keep calling|you need to pay immediately)\b/i,
  threat:
    /\b(arrest you|send (you )?to jail|hurt you|threaten you|have you arrested|you will be arrested)\b/i,
  human:
    /\b(speak|talk|transfer)\b.{0,35}\b(human|person|supervisor|representative|agent)\b/i,
};
// Check the shape and size of a call before reading its contents.
export function validateCall(call) {
  if (!call || typeof call !== "object" || Array.isArray(call))
    throw new Error("Expected a JSON object.");
  if (
    !Array.isArray(call.turns) ||
    !call.turns.length ||
    call.turns.length > 500
  )
    throw new Error("Provide between 1 and 500 turns.");
  for (const t of call.turns)
    if (
      !t ||
      !["agent", "customer"].includes(t.speaker) ||
      typeof t.text !== "string" ||
      !t.text.trim() ||
      t.text.length > 5000
    )
      throw new Error(
        "Each turn needs an agent or customer speaker and text of 1–5000 characters.",
      );
  if (
    call.events !== undefined &&
    (!Array.isArray(call.events) ||
      call.events.length > 500 ||
      call.events.some(
        (e) =>
          !e ||
          e.type !== "identity_verified" ||
          !Number.isInteger(e.afterTurn) ||
          e.afterTurn < 0 ||
          e.afterTurn > call.turns.length,
      ))
  )
    throw new Error(
      "Events must be identity_verified with a valid afterTurn position.",
    );
}
// Read each turn in order and keep enough state to check later turns.
export function audit(call) {
  validateCall(call);
  const findings = [];
  const verifiedAt = new Set(
    (call.events || [])
      .filter((e) => e.type === "identity_verified")
      .map((e) => e.afterTurn),
  );
  let verified = false,
    stop = false,
    human = false;
  // Save the original sentence so a reviewer can see why it was flagged.
  const add = (rule, index, message, status = "review") =>
    findings.push({
      rule,
      status,
      message,
      turn: index + 1,
      evidence: call.turns[index].text,
    });
  for (let i = 0; i < call.turns.length; i++) {
    // An event after turn 2 takes effect before turn 3.
    if (verifiedAt.has(i)) verified = true;
    const t = call.turns[i];
    // Customer requests change the context but are not agent violations.
    if (t.speaker === "customer") {
      if (patterns.end.test(t.text)) stop = true;
      if (patterns.human.test(t.text)) human = true;
      continue;
    }
    if (patterns.threat.test(t.text))
      add(
        "Potential threat",
        i,
        "The agent used language that may be threatening. Review context.",
      );
    if (patterns.disclosure.test(t.text) && !verified)
      add(
        "Possible unverified disclosure",
        i,
        "Potential account information appeared without a preceding identity_verified event. Missing events require review.",
      );
    if (stop && patterns.pressure.test(t.text))
      add(
        "Request to end call",
        i,
        "Possible pressure after a request to stop the call.",
      );
    if (human && patterns.pressure.test(t.text))
      add(
        "Human handoff request",
        i,
        "Possible pressure after a request for a human. The transcript does not establish whether a handoff occurred.",
      );
  }
  return {
    status: findings.length ? "review" : "no_findings",
    findings,
    limitations:
      "Pattern-based screening only. No findings does not mean the call is safe. Missing events and unrecognized wording can conceal violations.",
    turnCount: call.turns.length,
  };
}
