# Callguard

A local, database-free prototype for reviewing AI voice-agent transcripts. React displays results from a Node/Express API; a separate screening module returns evidence for limited English-language checks. It does not transcribe audio. No external AI API is required.

## Run

Prerequisites: Node.js 18 or later and npm. From the repository root, run:

```sh
npm ci && npm run build && npm start
```

The command prints a sample audit result, then starts the app. Open http://127.0.0.1:3000 and select **New audit**. Load either example and run the audit. The API listens on localhost by default and results are not saved. Docker is optional: `docker build -t callguard .` followed by `docker run --rm -p 127.0.0.1:3000:3000 callguard`.

Run `npm test` for the automated tests, `npm run evaluate` for a small labelled synthetic development set, and `npm run benchmark:http` for a local HTTP benchmark. The evaluation was created with awareness of the implementation: it is not independent, representative or a production accuracy estimate. The HTTP benchmark uses synthetic calls of 3, 20 and 80 turns without persistence or semantic inference. `npm run benchmark` is an additional in-process microbenchmark.

## Input

`POST /api/audit` accepts JSON with `turns` (1–500 objects with `speaker` of `agent` or `customer` and `text`), and optional `events`. An identity event `{ "type": "identity_verified", "afterTurn": 2 }` records successful verification after the second turn; 0 means before the first. If no event is supplied, verification is unknown; it is not proof of failure.

## Limitations

This is a prototype, not a complete submission or production safety system. Patterns cover only a few English expressions and can miss paraphrases, negations, context and entire violation categories. Findings need human review; no findings is not a safety verdict. There is no authentication; do not expose the service publicly or use sensitive transcripts. Input schema and policies are assumptions because the assignment does not specify them. An independent labelled evaluation, generalization beyond fixed patterns, realistic load tests and validation on a clean evaluation machine remain to be completed before submission. The current rules alone risk violating the assignment's prohibition on hardcoded/overfitted solutions.

## Using the interface

Use **Audit a call** to paste one turn per line, starting with `Agent:` or `Customer:`. The JSON tab supports explicit identity-verification events. Example buttons load sample calls, and the moon/sun button switches themes; only the theme preference is saved in browser storage. Audit content is not persisted. The API binds to localhost by default and provides no authentication; it is intended only for a local demo.

## How the project is organized

```text
Yubi/
├── README.md                 How to run, test and understand the project
├── SUBMISSION.md             Draft report in the assignment's format
├── CHECKLIST.md              Current compliance and security review
├── Dockerfile                Container build and startup
├── package.json              Commands and direct dependency versions
├── package-lock.json         Locked dependency tree for npm ci
├── src/
│   ├── audit.js              Input checks and transcript screening
│   ├── server.js             Express API, origin policy and error handling
│   ├── run.js                Sample audit and server startup
│   └── ui/                   React interface and styling
├── samples/evaluation.json   Small synthetic development evaluation set
└── tests/                    Automated checks and benchmark scripts
```

A user enters a transcript in React, the Express API validates the request, and the audit module scans the turns in order. The API returns findings and evidence to the interface. The sample data, evaluation and benchmarks do not require a database or API key.

## CORS and security

The API permits same-origin browser calls by default. Set `ALLOWED_ORIGINS` to a comma-separated list of exact trusted origins only when cross-origin browser access is necessary (for example, the Vite server at `http://127.0.0.1:5173`). Unlisted browser origins are rejected; credentials are not enabled. Requests without an Origin header still work for command-line clients and automated tests. CORS is not authentication and is not a complete defense against malicious local clients or DNS rebinding.

The API uses request-size limits, input validation, browser security headers and JSON error responses. It listens on localhost by default. It has no login, authorization, rate limiting or durable audit trail, and has not received a penetration test. Keep it local and use synthetic transcripts. For Docker, bind the published port to localhost as shown above; the service listens on all container interfaces internally. Public deployment requires proper access controls, TLS and additional review.
