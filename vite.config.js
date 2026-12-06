// Send API requests to Express while using the Vite development server.
import { defineConfig } from "vite";
export default defineConfig({
  server: { proxy: { "/api": "http://127.0.0.1:3000" } },
});
