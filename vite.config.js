import { firstModules } from "./src/first-modules.js";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { tiaSamplePages } from "./src/routes/course-tia-samples.js";

// Match production clean URLs for standalone sample files in public/.
// Otherwise Vite's development server serves the React entry point.
const samples = new Set(tiaSamplePages.map(({ path }) => path));
samples.add("/muestras/automatizacion-desde-cero/modulo-1");
for (const slug of Object.keys(firstModules)) samples.add("/muestras/" + slug + "/modulo-1");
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
  // Keep the licence notices together at the end of each generated file.
  esbuild: { legalComments: "eof" },
  build: {
    manifest: true,
    // Keep the shared action icons in one request instead of three small chunks.
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          if (/lucide-react\/dist\/esm\/icons\/(arrow-right|circle-check|play)\.js$/.test(id)) return "course-actions";
        },
      },
    },
  },
});
