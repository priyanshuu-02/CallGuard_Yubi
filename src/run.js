// Run a small example before starting the local app.
import app from "./server.js";
import { audit } from "./audit.js";
const example = {
  turns: [
    { speaker: "customer", text: "Please stop calling." },
    { speaker: "agent", text: "You must pay now." },
  ],
};
console.log("Sample audit:", JSON.stringify(audit(example)));
const port = Number(process.env.PORT) || 3000;
app.listen(port, process.env.HOST || "127.0.0.1", () =>
  console.log(`Callguard available at http://127.0.0.1:${port}`),
);
