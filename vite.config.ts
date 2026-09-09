import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Two documents, not a client-side router: the Worker serves static assets
  // with no SPA fallback, so a real how-it-works.html is what makes the URL
  // survive a refresh or a link someone forwards.
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        howItWorks: path.resolve(__dirname, "how-it-works.html"),
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
