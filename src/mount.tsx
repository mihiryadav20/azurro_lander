import { StrictMode, type ReactNode } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"

/**
 * Each built HTML file is prerendered (scripts/prerender.mjs), so #root already
 * holds the page when this runs. Hydration keeps that markup; the dev server
 * has an empty #root and gets a fresh mount.
 */
export function mount(node: ReactNode) {
  const container = document.getElementById("root")
  if (!container) throw new Error("missing #root")
  const tree = <StrictMode>{node}</StrictMode>
  if (container.hasChildNodes()) {
    hydrateRoot(container, tree)
  } else {
    createRoot(container).render(tree)
  }
}
