# Assignment and security checklist

This is a current assessment, not a claim of full compliance. See `SUBMISSION.md` for the technical report.

## Repository and execution

- [x] `README.md`, `SUBMISSION.md`, `Dockerfile`, `src/` and `tests/` are present.
- [x] `package-lock.json` locks the npm dependency tree; `npm ci` installs it.
- [x] The documented command installs dependencies, builds the UI, prints a sample audit and starts the app.
- [x] On 6 December 2026, the documented one-command flow installed, built, printed a sample result and started from a fresh temporary copy in under three minutes on this Windows machine. The npm cache and network were available; an evaluator machine may differ.
- [x] The Docker image was built without the build cache; the container served the UI, processed a sample audit, and passed all eight automated tests.
- [x] Docker base image is pinned by digest; dependency packages are locked. Network and registry availability still affect a clean build.

## Correctness and evidence

- [x] Automated checks exercise validation, speaker separation, verification order, API responses and CORS behavior.
- [x] `npm run evaluate` measures results on 16 synthetic development cases and shows misses; `npm run benchmark:http` measures a local HTTP workload.
- [ ] The pattern-based detector misses paraphrases and can misread context. It does not demonstrate the assignment's required generalization beyond hardcoded or overfitted logic.
- [ ] The evaluation set is small, synthetic and not independent. Representative, independently labelled calls and per-policy precision/recall are still required.
- [ ] The benchmark includes varied synthetic call lengths and concurrent clients. It does not demonstrate sustained production behavior or real peak traffic for 100,000 calls a day.

## Security and privacy

- [x] Browser origins are restricted by default; tests cover same-origin, explicitly allowed and rejected origins and preflight requests.
- [x] Production dependency audit reported no known vulnerabilities during the latest review. API bodies are size-limited and validated. Error messages and security headers are present. The normal server binds to localhost.
- [ ] No login, role-based authorization, rate limiting, durable records or penetration test. CORS is not authentication. Do not expose the prototype or use sensitive call data.

## Submission

- [ ] Candidate name, college, roll number and repository URL must be filled in.
- [ ] Create the repository, commit the chosen code and provide its actual frozen commit SHA to the coordinator. The PDF asks for the hash inside the write-up as well, which is self-referential; clarify the coordinator's preferred convention.
- [ ] Confirm the exact deadline with the coordinator. The PDF says Sunday at 5:00 PM IST but does not give a calendar date.
- [ ] Review the AI assistance record and confirm all engines and tools used.
- [ ] The app is not ready to claim full compliance until the unresolved items above are addressed.
