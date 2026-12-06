// Measure the audit function alone using the same short call each time.
import { performance } from "node:perf_hooks";
import { audit } from "../src/audit.js";
const sample = {
  turns: [
    { speaker: "agent", text: "Hello, this is Alex calling." },
    { speaker: "customer", text: "Please stop calling." },
    { speaker: "agent", text: "You must pay now." },
  ],
};
const n = 100000;
for (let i = 0; i < 1000; i++) audit(sample);
const start = performance.now();
for (let i = 0; i < n; i++) audit(sample);
const seconds = (performance.now() - start) / 1000;
console.log(
  JSON.stringify(
    {
      calls: n,
      turnsPerCall: 3,
      seconds: Number(seconds.toFixed(3)),
      callsPerSecond: Math.round(n / seconds),
      node: process.version,
      scope:
        "in-process engine only; excludes HTTP, storage, network and peak-load behavior",
    },
    null,
    2,
  ),
);
