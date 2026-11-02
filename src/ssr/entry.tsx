/**
 * Render-to-string entry for the build-time prerender. Not imported by the
 * client bundle; scripts/prerender.mjs bundles this with rolldown and injects
 * the markup into each route's HTML file after vite build.
 *
 * All copy must be present here so crawlers, link previews and curl get the
 * real page without running JavaScript.
 *
 * renderToString, not renderToStaticMarkup: hydration needs the same tree the
 * client renders on first pass, extra attributes and all.
 * renderToStaticMarkup drops some of them (e.g. extraRootAttributes), so
 * hydrating its output can trip mismatches that a string render never does.
 */
import { renderToString } from "react-dom/server"

import { Audits } from "@/components/azurro/Audits"
import { AzurroLanding } from "@/components/azurro/AzurroLanding"
import { HowItWorks } from "@/components/azurro/HowItWorks"
import { Privacy } from "@/components/azurro/Privacy"
import { Terms } from "@/components/azurro/Terms"

const PAGES = {
  "/": AzurroLanding,
  "/how-it-works": HowItWorks,
  "/audits": Audits,
  "/privacy": Privacy,
  "/terms": Terms,
} as const

export type PrerenderPath = keyof typeof PAGES

export function render(pathname: PrerenderPath): string {
  const Page = PAGES[pathname]
  return renderToString(<Page />)
}
