import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { fs: { deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/.local-tia/**", "**/.wrangler/**", "**/.dev.vars*", "**/server/tia/wrangler.jsonc"] } },
  build: {
    manifest: true,
  },
});
