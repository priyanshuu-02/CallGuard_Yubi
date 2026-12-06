import { test } from "node:test";
import assert from "node:assert/strict";
import app from "../src/server.js";

// Start a separate server so these checks never affect the user's running app.
test("API validates requests and controls browser origins", async () => {
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  const oldAllowed = process.env.ALLOWED_ORIGINS;
  try {
    let res = await fetch(`${url}/api/audit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: '{"turns":[]}',
    });
    assert.equal(res.status, 400);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    res = await fetch(`${url}/api/unknown`);
    assert.equal(res.status, 404);
    res = await fetch(`${url}/api/audit`);
    assert.equal(res.status, 405);
    res = await fetch(`${url}/api/audit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{",
    });
    assert.equal(res.status, 400);
    res = await fetch(`${url}/api/audit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: url },
      body: JSON.stringify({ turns: [{ speaker: "agent", text: "Hello" }] }),
    });
    assert.equal((await res.json()).status, "no_findings");
    res = await fetch(`${url}/api/audit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: "https://untrusted.example",
      },
      body: "{}",
    });
    assert.equal(res.status, 403);
    assert.equal(res.headers.get("access-control-allow-origin"), null);
    process.env.ALLOWED_ORIGINS = "https://reviewer.example";
    res = await fetch(`${url}/api/audit`, {
      method: "OPTIONS",
      headers: {
        Origin: "https://reviewer.example",
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "content-type",
      },
    });
    assert.equal(res.status, 204);
    assert.equal(
      res.headers.get("access-control-allow-origin"),
      "https://reviewer.example",
    );
    res = await fetch(`${url}/api/audit`, {
      method: "OPTIONS",
      headers: {
        Origin: "https://reviewer.example",
        "Access-Control-Request-Method": "DELETE",
      },
    });
    assert.equal(res.status, 403);
  } finally {
    if (oldAllowed === undefined) delete process.env.ALLOWED_ORIGINS;
    else process.env.ALLOWED_ORIGINS = oldAllowed;
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
});
