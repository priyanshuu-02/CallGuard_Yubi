# Problem 4 — AI Voice Agent Safety & Invariant Verification

Candidate Name: [add full name]  
Institution & Roll Identifier: [add college and roll number]  
GitHub Repository Link: https://github.com/priyanshuu-02/CallGuard_Yubi  
Target Commit Hash: [supply final SHA to coordinator; see note below]

## 1. Problem Definition
Screen voice-agent conversations for policy violations at scale, with evidence for human review. Input format and policies were not specified, so this prototype assumes speaker-labelled transcripts and optional structured identity events.

## 2. Solution Approach with use case
A reviewer submits a transcript; the API validates it, checks supported policies, and returns relevant excerpts. Unknown identity state triggers review when a possible disclosure is found. Results remain in the session and may be exported.

## 3. User Interface Design
React provides an audit workspace, findings, conversation view and coverage descriptions.

## 4. System Architecture & Technical Approach
Express handles validation and an independent Node.js module checks ordered turns and verification events. No persistent store or external model is required. Bounded input constrains per-call processing. Pattern checks provide a baseline only, not semantic understanding.

## 5. Invariants, Concurrency & Edge Conditions
Verification must precede disclosure; customer speech is not treated as agent speech; malformed input is rejected. Tests exercise ordering and input limits. No findings is not proof of safety. More adversarial and held-out tests are required.

## 6. Empirical Benchmarks & Performance Metrics
A local HTTP run on Node 18.20.8 / Windows / Ryzen 7 5800H with 1,200 synthetic calls of 3, 20 and 80 turns and 20 concurrent clients measured 922 requests/s, p50 19.55 ms, p95 26.76 ms, p99 94.64 ms and zero HTTP errors. It excludes storage, model inference and real traffic. On a 16-call synthetic development set, precision/recall were 0.50/0.50 for threats, 1.00/0.67 for disclosure, 1.00/0.50 for stop requests and 1.00/0.50 for handoff. The set is small, constructed with knowledge of the code and not independent; these numbers are not production estimates. Reproduce with `npm run benchmark:http` and `npm run evaluate`.

## 7. Trade-Off Analysis & Scalability Limits
No database reduces setup but loses history on restart. Simple rules are fast but miss paraphrases and contextual violations; this baseline does not yet satisfy the requirement to generalize beyond hardcoded logic. At higher scale, bounded queues, worker processes, durable storage, monitoring and access control need evaluation.

## 8. AI Assistance Audit Log
Codex assisted development. An initial AI-generated server started listening when imported by the API tests, leaving the test process running. The test hang revealed the issue; the server now listens only when executed as the entry point. Record the specific engine used before submission.

Note: embedding the final commit SHA inside the same commit is self-referential. Confirm the coordinator's preferred convention and supply the actual frozen SHA separately.

