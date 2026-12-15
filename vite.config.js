import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { tiaSamplePages } from "./src/routes/course-tia-samples.js";

// Match production clean URLs for standalone sample files in public/.
// Otherwise Vite's development server serves the React entry point.
const samples = new Set(tiaSamplePages.map(({ path }) => path));
const sampleUrls = {
  name: "boj-sample-urls",
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const path = req.url?.split("?", 1)[0];
      if (samples.has(path)) req.url = path + ".html" + req.url.slice(path.length);
      next();
    });
  },
};

export default defineConfig({
  plugins: [react(), sampleUrls],
  server: { fs: { deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/.local-tia/**", "**/.wrangler/**", "**/.dev.vars*", "**/server/tia/wrangler.jsonc"] } },
  build: {
    manifest: true,
  },
});
