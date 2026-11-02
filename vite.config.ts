import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Separate documents, not a client-side router: the Worker serves static
  // assets with no SPA fallback, so a real .html per page is what makes each
  // URL survive a refresh or a link someone forwards.
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        howItWorks: path.resolve(__dirname, "how-it-works.html"),
        audits: path.resolve(__dirname, "audits.html"),
        privacy: path.resolve(__dirname, "privacy.html"),
        terms: path.resolve(__dirname, "terms.html"),
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
