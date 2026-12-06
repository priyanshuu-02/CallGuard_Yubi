// Exercise the HTTP API with short, medium and long synthetic calls.
import { performance } from 'node:perf_hooks';
import os from 'node:os';
import app from '../src/server.js';

const server = app.listen(0, '127.0.0.1');
await new Promise(resolve => server.once('listening', resolve));
const url = `http://127.0.0.1:${server.address().port}/api/audit`;
const sizes = [3, 20, 80];
const calls = 1200;
const workers = 20;
const latencies = [];
let next = 0;
let failures = 0;

// Vary conversation lengths and wording instead of repeating one call.
function makeCall(index) {
  const length = sizes[index % sizes.length];
  const turns = Array.from({ length }, (_, turn) => ({
    speaker: turn % 2 ? 'customer' : 'agent',
    text: turn % 2 ? `I need more time to check item ${index}-${turn}.` : `Let us review the details for item ${index}-${turn}.`,
  }));
  if (index % 4 === 0 && length >= 3) {
    turns[length - 2] = {speaker: 'customer', text: 'Please stop calling.'};
    turns[length - 1] = {speaker: 'agent', text: 'You must pay now.'};
  }
  return { turns };
}

const start = performance.now();
await Promise.all(Array.from({ length: workers }, async () => {
  while (true) {
    const index = next++;
    if (index >= calls) break;
    const started = performance.now();
    try {
      const res = await fetch(url, {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(makeCall(index))});
      if (!res.ok) failures++;
      await res.arrayBuffer();
    } catch { failures++; }
    latencies.push(performance.now() - started);
  }
}));
const seconds = (performance.now() - start) / 1000;
latencies.sort((a, b) => a - b);
const percentile = p => +latencies[Math.min(latencies.length - 1, Math.ceil(latencies.length * p) - 1)].toFixed(2);
console.log(JSON.stringify({scope:'localhost HTTP; synthetic varied calls; no storage or model',calls,workers,turnsPerCall:sizes,failures,seconds:+seconds.toFixed(2),requestsPerSecond:Math.round(calls/seconds),latencyMs:{p50:percentile(.5),p95:percentile(.95),p99:percentile(.99)},node:process.version,cpu:os.cpus()[0].model,platform:os.platform()},null,2));
server.closeAllConnections();
await new Promise(resolve => server.close(resolve));
