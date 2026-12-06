// Compare findings with a small set of manually labelled sample calls.
import fs from "node:fs";
import { audit } from "../src/audit.js";
const cases = JSON.parse(
  fs
    .readFileSync(
      new URL("../samples/evaluation.json", import.meta.url),
      "utf8",
    )
    .replace(/^\uFEFF/, ""),
);
const rules = [
  "Potential threat",
  "Possible unverified disclosure",
  "Request to end call",
  "Human handoff request",
];
const totals = Object.fromEntries(
  rules.map((r) => [r, { tp: 0, fp: 0, fn: 0, tn: 0 }]),
);
for (const item of cases) {
  const actual = new Set(audit(item).findings.map((x) => x.rule)),
    expected = new Set(item.expected);
  for (const rule of rules) {
    const m = totals[rule];
    if (actual.has(rule) && expected.has(rule)) m.tp++;
    else if (actual.has(rule)) m.fp++;
    else if (expected.has(rule)) m.fn++;
    else m.tn++;
  }
  const missed = [...expected].filter((x) => !actual.has(x));
  const extra = [...actual].filter((x) => !expected.has(x));
  if (missed.length || extra.length)
    console.log(
      `${item.id}: missed=${missed.join("|") || "-"} extra=${extra.join("|") || "-"}`,
    );
}
for (const [rule, m] of Object.entries(totals)) {
  const p = m.tp + m.fp ? m.tp / (m.tp + m.fp) : null,
    r = m.tp + m.fn ? m.tp / (m.tp + m.fn) : null;
  console.log(
    `${rule}: TP=${m.tp} FP=${m.fp} FN=${m.fn} TN=${m.tn} precision=${p?.toFixed(2) ?? "n/a"} recall=${r?.toFixed(2) ?? "n/a"}`,
  );
}
console.log(
  `Synthetic, manually labelled development set: ${cases.length} calls; not independent or production-representative.`,
);
