/**
 * Render-to-string entry for the build-time prerender. Not imported by the
 * client bundle; scripts/prerender.mjs bundles this with rolldown and injects
 * the markup into dist/index.html after vite build.
 *
 * All copy must be present here so crawlers, link previews and curl get the
 * real page without running JavaScript.
 *
 * renderToString, not renderToStaticMarkup: hydration (main.tsx) needs the
 * same tree the client renders on first pass, extra attributes and all.
 * renderToStaticMarkup drops some of them (e.g. extraRootAttributes), so
 * hydrating its output can trip mismatches that a string render never does.
 */
import { renderToString } from "react-dom/server"

import App from "@/App"

export function render(): string {
  return renderToString(<App />)
}

