import { StrictMode } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"

import "./index.css"
import App from "./App.tsx"

// dist/index.html is prerendered (scripts/prerender.mjs), so the mount point
// already holds the full page when this runs. Hydration keeps that markup
// instead of wiping it; a non-prerendered dev server gets createRoot as usual.
const container = document.getElementById("root")!
const tree = (
  <StrictMode>
    <App />
  </StrictMode>
)

if (container.hasChildNodes()) {
  hydrateRoot(container, tree)
} else {
  createRoot(container).render(tree)
}
