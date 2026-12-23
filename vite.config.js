import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const STRICT_CSP =
  "default-src 'self'; base-uri 'self'; form-action 'self'; img-src 'self' data:; object-src 'none'; style-src 'self'; script-src 'self';";
const DEV_CSP =
  "default-src 'self'; base-uri 'self'; form-action 'self'; img-src 'self' data:; object-src 'none'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self' ws: wss:;";

/**
 * Relax the production CSP only while Vite serves the dev server.
 * React Refresh injects an inline preamble and HMR needs a WebSocket connection,
 * while the built index.html keeps the strict same-origin policy untouched.
 * @returns {import("vite").Plugin}
 */
function devCspPlugin() {
  return {
    name: "movie-explorer-dev-csp",
    apply: "serve",
    transformIndexHtml(html) {
      return html.replace(
        new RegExp(
          `<meta http-equiv="Content-Security-Policy" content="${STRICT_CSP.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"\\s*/?>`,
        ),
        `<meta http-equiv="Content-Security-Policy" content="${DEV_CSP}" />`,
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devCspPlugin()],
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.js"],
    css: false,
  },
});
