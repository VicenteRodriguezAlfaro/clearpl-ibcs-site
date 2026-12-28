import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative base works cleanly on GitHub Pages (/repo/), Cloudflare Pages (*.pages.dev), and custom domains.
export default defineConfig({
  base: "./",
  plugins: [react()],
  server: {
    port: 5175,
    strictPort: false
  }
});
