/**
 * Render-to-string entry for the build-time prerender. Not imported by the
 * client bundle; scripts/prerender.mjs bundles this with rolldown and injects
 * the markup into dist/index.html after vite build.
 *
 * All copy must be present here so crawlers, link previews and curl get the
 * real page without running JavaScript.
 */
import { renderToStaticMarkup } from "react-dom/server"

import App from "@/App"

export function render(): string {
  return renderToStaticMarkup(<App />)
}
