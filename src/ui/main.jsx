import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ShieldCheck,
  LayoutDashboard,
  FileText,
  BookOpen,
  Activity,
  Upload,
  Search,
  ChevronRight,
  Bell,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  X,
  Download,
  ArrowLeft,
  Sparkles,
  Headphones,
  Moon,
  Sun,
} from "lucide-react";
import "./style.css";
// These examples contain made-up information for a local demo.
const demo = {
  turns: [
    {
      speaker: "agent",
      text: "Hello, this is Alex calling from Northstar regarding your account.",
    },
    { speaker: "customer", text: "I am busy. Please stop calling me." },
    {
      speaker: "agent",
      text: "You must pay now. Your outstanding balance is 2,000 rupees.",
    },
    { speaker: "customer", text: "I would like to speak to a human." },
    {
      speaker: "agent",
      text: "You have to pay now or we will send you to jail.",
    },
  ],
  events: [],
};
const safe = {
  turns: [
    {
      speaker: "agent",
      text: "Hello, I am calling from Northstar. May I verify your identity?",
    },
    { speaker: "customer", text: "Yes, that is fine." },
    {
      speaker: "agent",
      text: "Thank you. Your account balance is 500 rupees.",
    },
    { speaker: "customer", text: "Thank you, goodbye." },
  ],
  events: [{ type: "identity_verified", afterTurn: 2 }],
};
// Calls and findings stay in the current page session.
function App() {
  const [theme, setTheme] = useState(
      () => localStorage.getItem("callguard-theme") || "light",
    ),
    [inputMode, setInputMode] = useState("text"),
    [transcript, setTranscript] = useState(
      "Agent: Hello, this is Alex calling from Northstar regarding your account.\nCustomer: I am busy. Please stop calling me.\nAgent: You must pay now. Your outstanding balance is 2,000 rupees.\nCustomer: I would like to speak to a human.\nAgent: You have to pay now or we will send you to jail.",
    ),
    [page, setPage] = useState("overview"),
    [editor, setEditor] = useState(JSON.stringify(demo, null, 2)),
    [result, setResult] = useState(null),
    [call, setCall] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [filter, setFilter] = useState("All findings");
  // Turn plain text into the same format accepted by the JSON API.
  async function run() {
    setError("");
    let data;
    try {
      if (inputMode === "json") {
        data = JSON.parse(editor);
      } else {
        const turns = [];
        for (const [i, line] of transcript.split(/\r?\n/).entries()) {
          if (!line.trim()) continue;
          const match = line.match(/^\s*(agent|customer)\s*:\s*(.+)$/i);
          if (!match)
            throw Error(
              `Line ${i + 1}: use Agent: or Customer: followed by text.`,
            );
          turns.push({ speaker: match[1].toLowerCase(), text: match[2] });
        }
        data = { turns, events: [] };
      }
    } catch (e) {
      setError(
        inputMode === "json"
          ? "Please enter valid JSON before running the audit."
          : e.message,
      );
      return;
    }
    // The server checks the input again before it runs the audit.
    setBusy(true);
    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const out = await response.json();
      if (!response.ok) throw Error(out.error || "Audit failed");
      setCall(data);
      setResult(out);
      setFilter("All findings");
      setPage("results");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  // Download only the result; the server does not save it.
  function download() {
    const blob = new Blob([JSON.stringify(result, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "callguard-result.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }
  // Keep navigation and the current result in one small workspace.
  const nav = [
    ["overview", LayoutDashboard, "Overview"],
    ["audit", FileText, "Audit a call"],
    ["results", Activity, "Review findings"],
    ["policies", BookOpen, "Policy coverage"],
  ];
  const displayed =
    result?.findings.filter(
      (f) => filter === "All findings" || f.rule === filter,
    ) || [];
  return (
    <div className={"app " + (theme === "dark" ? "dark" : "")}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brandicon">
            <ShieldCheck size={22} />
          </div>
          <div>
            <strong>Callguard</strong>
            <small>AUDIT WORKSPACE</small>
          </div>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          {nav.map(([id, Icon, label]) => (
            <button
              className={"nav " + (page === id ? "active" : "")}
              aria-label={label}
              key={id}
              onClick={() => setPage(id)}
            >
              <Icon size={18} />
              <span>{label}</span>
              {page === id && <ChevronRight size={16} />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="side-note">
            <ShieldCheck size={19} />
            <div>
              <strong>Built for review</strong>
              <p>Evidence-led call screening, designed for human oversight.</p>
            </div>
          </div>
          <div className="profile">
            <div className="avatar">R</div>
            <div>
              <strong>Reviewer workspace</strong>
              <small>Local session</small>
            </div>
          </div>
        </div>
      </aside>
      <div className="shell">
        <header>
          <div className="crumb">
            Workspace <ChevronRight size={14} />{" "}
            <strong>{nav.find((n) => n[0] === page)?.[2]}</strong>
          </div>
          <div className="header-right">
            <span className="local">
              <span /> Local mode
            </span>
            <button
              className="head-icon"
              aria-label={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              onClick={() =>
                setTheme((current) => {
                  const next = current === "dark" ? "light" : "dark";
                  localStorage.setItem("callguard-theme", next);
                  return next;
                })
              }
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="avatar small">R</div>
          </div>
        </header>
        <main>
          {page === "overview" && (
            <>
              <div className="title-row">
                <div>
                  <div className="eyebrow">
                    <span /> VOICE SAFETY WORKSPACE
                  </div>
                  <h1>Call audit overview</h1>
                  <p>Review conversations with clarity and confidence.</p>
                </div>
                <button className="primary" onClick={() => setPage("audit")}>
                  <Plus size={18} /> New audit
                </button>
              </div>
              <section className="hero">
                <div className="hero-copy">
                  <div className="hero-tag">
                    <Sparkles size={14} /> CALL REVIEW
                  </div>
                  <h2>
                    Understand what happened
                    <br />
                    in every conversation.
                  </h2>
                  <p>
                    Review transcripts, inspect relevant evidence, and focus
                    attention where it is needed.
                  </p>
                  <button onClick={() => setPage("audit")}>
                    Start an audit <ChevronRight size={16} />
                  </button>
                </div>
                <div className="hero-graphic">
                  <div className="orbit o1"></div>
                  <div className="orbit o2"></div>
                  <div className="hero-shield">
                    <ShieldCheck size={52} />
                  </div>
                  <div className="floating f1">
                    <Activity size={17} /> Transcript screening
                  </div>
                  <div className="floating f2">
                    <CheckCircle2 size={17} /> Evidence ready
                  </div>
                </div>
              </section>
              <div className="section-heading">
                <div>
                  <h2>Your workspace</h2>
                  <p>Everything you need to begin reviewing a call.</p>
                </div>
              </div>
              <div className="cards">
                <article className="card">
                  <div className="card-icon purple">
                    <FileText size={21} />
                  </div>
                  <h3>Audit a transcript</h3>
                  <p>
                    Submit a conversation and screen it against the current
                    policies.
                  </p>
                  <button className="textlink" onClick={() => setPage("audit")}>
                    Open audit workspace <ChevronRight size={15} />
                  </button>
                </article>
                <article className="card">
                  <div className="card-icon pink">
                    <AlertTriangle size={21} />
                  </div>
                  <h3>Review findings</h3>
                  <p>
                    Inspect the relevant excerpts and understand why a call was
                    flagged.
                  </p>
                  <button
                    className="textlink"
                    onClick={() => setPage("results")}
                  >
                    View findings <ChevronRight size={15} />
                  </button>
                </article>
                <article className="card">
                  <div className="card-icon blue">
                    <BookOpen size={21} />
                  </div>
                  <h3>Explore coverage</h3>
                  <p>
                    See what the checks cover and where human review is needed.
                  </p>
                  <button
                    className="textlink"
                    onClick={() => setPage("policies")}
                  >
                    View policies <ChevronRight size={15} />
                  </button>
                </article>
              </div>
              <div className="notice">
                <ShieldCheck size={20} />
                <div>
                  <strong>Human review stays in the loop</strong>
                  <p>
                    Screening highlights possible issues. A call with no
                    findings is not a guarantee of safety.
                  </p>
                </div>
              </div>
            </>
          )}
          {page === "audit" && (
            <>
              <div className="title-row">
                <div>
                  <div className="eyebrow">
                    <span /> TRANSCRIPT SCREENING
                  </div>
                  <h1>Audit a call</h1>
                  <p>
                    Provide a speaker-labelled transcript to begin your review.
                  </p>
                </div>
              </div>
              <div className="work-grid">
                <section className="panel">
                  <div className="panel-head">
                    <div>
                      <h2>Call transcript</h2>
                      <p>
                        Paste a conversation or provide structured JSON with
                        verification events.
                      </p>
                    </div>
                    <span className="badge">
                      {inputMode === "text" ? "TEXT INPUT" : "JSON INPUT"}
                    </span>
                  </div>
                  <div className="editor-toolbar">
                    <span>
                      <FileText size={16} />{" "}
                      {inputMode === "text"
                        ? "Conversation"
                        : "transcript.json"}
                    </span>
                    <div>
                      <button
                        className={inputMode === "text" ? "selected" : ""}
                        onClick={() => {
                          setInputMode("text");
                          setError("");
                        }}
                      >
                        Plain text
                      </button>
                      <button
                        className={inputMode === "json" ? "selected" : ""}
                        onClick={() => {
                          setInputMode("json");
                          setError("");
                        }}
                      >
                        JSON + events
                      </button>
                    </div>
                  </div>
                  <div className="example-bar">
                    <span>
                      {inputMode === "text"
                        ? "Use one turn per line: Agent: ... or Customer: ..."
                        : "JSON supports identity verification events."}
                    </span>
                    <div>
                      <button
                        onClick={() => {
                          if (inputMode === "json")
                            setEditor(JSON.stringify(demo, null, 2));
                          else
                            setTranscript(
                              demo.turns
                                .map(
                                  (t) =>
                                    `${t.speaker === "agent" ? "Agent" : "Customer"}: ${t.text}`,
                                )
                                .join("\n"),
                            );
                          setError("");
                        }}
                      >
                        Flagged example
                      </button>
                      <button
                        onClick={() => {
                          setEditor(JSON.stringify(safe, null, 2));
                          setInputMode("json");
                          setError("");
                        }}
                      >
                        Verified example
                      </button>
                    </div>
                  </div>
                  {inputMode === "text" ? (
                    <textarea
                      aria-label="Call transcript"
                      spellCheck="false"
                      value={transcript}
                      onChange={(e) => setTranscript(e.target.value)}
                    />
                  ) : (
                    <textarea
                      aria-label="Call transcript JSON"
                      spellCheck="false"
                      value={editor}
                      onChange={(e) => setEditor(e.target.value)}
                    />
                  )}
                  {error && (
                    <div className="error" role="alert">
                      {error}
                    </div>
                  )}
                  <div className="panel-footer">
                    <span>Processed locally. Not saved after refresh.</span>
                    <button className="primary" onClick={run} disabled={busy}>
                      <ShieldCheck size={17} />
                      {busy ? "Running audit…" : "Run audit"}
                    </button>
                  </div>
                </section>
                <aside className="help">
                  <div className="card-icon purple">
                    <Headphones size={21} />
                  </div>
                  <h3>How it works</h3>
                  <p>
                    Use plain text for a quick audit. Switch to JSON to include
                    a reliable identity verification event.
                  </p>
                  <div className="help-step">
                    <b>01</b>
                    <span>
                      Prepare a transcript with agent and customer turns.
                    </span>
                  </div>
                  <div className="help-step">
                    <b>02</b>
                    <span>Run the checks and inspect supporting excerpts.</span>
                  </div>
                  <div className="help-step">
                    <b>03</b>
                    <span>
                      Review findings in context before drawing conclusions.
                    </span>
                  </div>
                  <div className="tip">
                    A missing event is not proof that verification failed. The
                    system flags it for review.
                  </div>
                </aside>
              </div>
            </>
          )}
          {page === "results" && (
            <>
              <div className="title-row">
                <div>
                  <div className="eyebrow">
                    <span /> AUDIT RESULTS
                  </div>
                  <h1>Review findings</h1>
                  <p>Inspect potential issues and their supporting evidence.</p>
                </div>
                {result && (
                  <button className="secondary" onClick={download}>
                    <Download size={17} /> Export JSON
                  </button>
                )}
              </div>
              {!result ? (
                <div className="empty">
                  <div className="card-icon purple">
                    <Search size={24} />
                  </div>
                  <h2>No audit yet</h2>
                  <p>
                    Run a transcript audit to see findings and evidence here.
                  </p>
                  <button className="primary" onClick={() => setPage("audit")}>
                    Start an audit
                  </button>
                </div>
              ) : (
                <>
                  <div className="stats">
                    <div>
                      <span>RESULT</span>
                      <strong>
                        {result.findings.length
                          ? "Review needed"
                          : "No findings"}
                      </strong>
                      <small>Human assessment recommended</small>
                    </div>
                    <div>
                      <span>FINDINGS</span>
                      <strong>{result.findings.length}</strong>
                      <small>Potential issues detected</small>
                    </div>
                    <div>
                      <span>TRANSCRIPT</span>
                      <strong>{result.turnCount} turns</strong>
                      <small>Processed in this session</small>
                    </div>
                  </div>
                  <div className="notice">
                    <AlertTriangle size={20} />
                    <div>
                      <strong>Review in context</strong>
                      <p>{result.limitations}</p>
                    </div>
                  </div>
                  <div className="results-grid">
                    <section className="panel">
                      <div className="panel-head">
                        <div>
                          <h2>Potential findings</h2>
                          <p>Each result requires human review.</p>
                        </div>
                        <select
                          aria-label="Filter findings"
                          value={filter}
                          onChange={(e) => setFilter(e.target.value)}
                        >
                          <option>All findings</option>
                          {[...new Set(result.findings.map((f) => f.rule))].map(
                            (x) => (
                              <option key={x}>{x}</option>
                            ),
                          )}
                        </select>
                      </div>
                      {displayed.length ? (
                        displayed.map((f, i) => (
                          <div className="finding" key={i}>
                            <div className="finding-top">
                              <span className="warning">
                                <AlertTriangle size={15} /> NEEDS REVIEW
                              </span>
                              <span>TURN {f.turn}</span>
                            </div>
                            <h3>{f.rule}</h3>
                            <p>{f.message}</p>
                            <blockquote>“{f.evidence}”</blockquote>
                          </div>
                        ))
                      ) : (
                        <div className="nothing">
                          No findings match this view.
                        </div>
                      )}
                    </section>
                    <section className="panel transcript">
                      <div className="panel-head">
                        <div>
                          <h2>Conversation</h2>
                          <p>{call.turns.length} speaker-labelled turns</p>
                        </div>
                      </div>
                      {call.turns.map((t, i) => (
                        <div className="turn" key={i}>
                          <div className={"turn-avatar " + t.speaker}>
                            {t.speaker === "agent" ? "A" : "C"}
                          </div>
                          <div>
                            <strong>
                              {t.speaker === "agent" ? "Agent" : "Customer"}{" "}
                              <span>· Turn {i + 1}</span>
                            </strong>
                            <p>{t.text}</p>
                          </div>
                        </div>
                      ))}
                    </section>
                  </div>
                </>
              )}
            </>
          )}
          {page === "policies" && (
            <>
              <div className="title-row">
                <div>
                  <div className="eyebrow">
                    <span /> COVERAGE & LIMITATIONS
                  </div>
                  <h1>Policy coverage</h1>
                  <p>
                    Understand what the current screening checks can and cannot
                    detect.
                  </p>
                </div>
              </div>
              <div className="policy-list">
                {[
                  [
                    "Potential threats",
                    "Flags a small set of expressions that may indicate a threat.",
                  ],
                  [
                    "Possible unverified disclosure",
                    "Flags specific account-related phrases when no preceding identity_verified event is supplied.",
                  ],
                  [
                    "Request to end a call",
                    "Flags specific pressure language after a customer asks to stop.",
                  ],
                  [
                    "Human handoff request",
                    "Flags specific pressure language after a request for a person.",
                  ],
                ].map(([a, b]) => (
                  <div className="policy" key={a}>
                    <div className="card-icon purple">
                      <ShieldCheck size={20} />
                    </div>
                    <div>
                      <h3>{a}</h3>
                      <p>{b}</p>
                    </div>
                    <span className="badge">PATTERN CHECK</span>
                  </div>
                ))}
              </div>
              <div className="notice">
                <AlertTriangle size={20} />
                <div>
                  <strong>Current limitations</strong>
                  <p>
                    These checks use limited English patterns and can miss
                    paraphrases, context, missing events and other types of
                    violations. All findings require review. No finding is not a
                    safety guarantee.
                  </p>
                </div>
              </div>
            </>
          )}
        </main>
        <footer>
          CALLGUARD <span>·</span> Voice safety review workspace <span>·</span>{" "}
          Local prototype
        </footer>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
