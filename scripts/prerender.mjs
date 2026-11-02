/**
 * Prerenders every route into its own dist HTML file after vite build.
 *
 * Why: the Worker serves static assets with no SPA fallback and nothing else
 * renders the page, so crawlers, link previews and curl would otherwise see an
 * empty #root. This bundles src/ssr/entry.tsx with rolldown, renders each
 * route with react-dom/server, and injects the markup into the built HTML.
 *
 * Asset imports are stubbed with tokens ("__ASSET:mark-scoresheets.png__") and
 * re-pointed to the hashed files vite emitted into dist/assets, so
 * react-dom/server output carries real image URLs. React hydrates this markup
 * at runtime (mount.tsx uses hydrateRoot when children are present).
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const dist = path.join(root, "dist")

const pages = [
  {
    route: "/",
    file: "index.html",
    title: "Azurro · See every game played. Collect every rupee.",
    canonical: "https://azurro.co.in/",
  },
  {
    route: "/how-it-works",
    file: "how-it-works.html",
    title: "How VAR-o1 is set up · Azurro",
    canonical: "https://azurro.co.in/how-it-works",
  },
  {
    route: "/audits",
    file: "audits.html",
    title: "Audits · Azurro",
    canonical: "https://azurro.co.in/audits",
  },
  {
    route: "/privacy",
    file: "privacy.html",
    title: "Privacy · Azurro",
    canonical: "https://azurro.co.in/privacy",
  },
  {
    route: "/terms",
    file: "terms.html",
    title: "Terms · Azurro",
    canonical: "https://azurro.co.in/terms",
  },
]

const HOME_H1 = "Know what happened at every ground. Without being there."

/**
 * Stubs imported assets so a browserless bundle can still render <img src>;
 * the token is swapped for the real hashed URL below.
 */
function assetStubPlugin() {
  return {
    name: "prerender-asset-stub",
    resolveId(source) {
      if (/\.(png|webp|svg|css)(\?|$)/.test(source)) {
        return { id: "\0asset:" + source, namespace: "prerender-assets" }
      }
      return null
    },
    load(id) {
      if (id.startsWith("\0asset:")) {
        const base = path.basename(id.slice("\0asset:".length))
        return `export default "__ASSET:${base}__"`
      }
      return null
    },
  }
}

async function loadRenderer() {
  const { rolldown } = await import("rolldown")
  const bundle = await rolldown({
    input: path.join(root, "src/ssr/entry.tsx"),
    platform: "node",
    // resolve from node_modules at runtime instead of bundling them
    external: [/^react(-dom)?(\/|$)/, /^motion(\/|$)/],
    // Alias "@/x" to src/x before the native resolver runs — the same
    // mapping vite.config.ts uses. resolveId happens too late here.
    resolve: {
      alias: { "@": path.join(root, "src") },
    },
    plugins: [assetStubPlugin()],
  })
  const output = await bundle.generate({ format: "esm" })
  await bundle.close()

  // Inside the project, so the bare-react imports in the bundle resolve to
  // this repo's node_modules.
  const tmpDir = path.join(root, "node_modules", ".prerender")
  fs.mkdirSync(tmpDir, { recursive: true })
  const tmp = path.join(tmpDir, "entry.mjs")
  await fs.promises.writeFile(tmp, output.output[0].code)
  const mod = await import(pathToFileURL(tmp).href)
  return {
    render: mod.render,
    cleanup: () => fs.rmSync(tmpDir, { recursive: true, force: true }),
  }
}

/** Maps "__ASSET:foo.png__" tokens to the hashed file vite emitted. */
function resolveAssetTokens(markup) {
  const assetsDir = path.join(dist, "assets")
  const emitted = fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir) : []
  return markup.replace(/__ASSET:([^_"]+)__/g, (token, base) => {
    const ext = path.extname(base)
    const stem = path.basename(base, ext)
    // vite names hashed assets "stem-HASH.ext"
    const hit = emitted.find(
      (file) => file.startsWith(`${stem}-`) && file.endsWith(ext)
    )
    return hit ? `/assets/${hit}` : `/src/assets/${base}`
  })
}

const marker = '<div id="root"></div>'
const endMarker = "<!--azurro-prerender-end-->"

function inject(html, markup) {
  if (!html.includes(marker)) {
    const start = html.indexOf('<div id="root">')
    const end = html.indexOf(endMarker)
    if (start === -1 || end === -1) {
      throw new Error('could not find <div id="root"></div>')
    }
    html = html.slice(0, start) + html.slice(end + endMarker.length)
  }
  if (!html.includes(marker)) {
    throw new Error('could not find <div id="root"></div>')
  }
  return html.replace(marker, `<div id="root">${markup}</div>${endMarker}`)
}

function visibleText(fragment) {
  return fragment
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

function assertHead(html, page) {
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1]
  if (title !== page.title) {
    throw new Error(
      `${page.file}: title ${JSON.stringify(title)}, expected ${JSON.stringify(page.title)}`
    )
  }
  const canonical = html.match(
    /<link rel="canonical" href="([^"]+)"/
  )?.[1]
  if (canonical !== page.canonical) {
    throw new Error(
      `${page.file}: canonical ${JSON.stringify(canonical)}, expected ${JSON.stringify(page.canonical)}`
    )
  }
  if (page.route !== "/" && canonical === "https://azurro.co.in/") {
    throw new Error(`${page.file}: canonical points at the home page`)
  }
  for (const property of ["og:title", "og:description", "og:url", "og:image"]) {
    if (!html.includes(`property="${property}"`)) {
      throw new Error(`${page.file}: missing ${property}`)
    }
  }
  if (!html.includes("https://azurro.co.in/og/azurro-banner.png")) {
    throw new Error(`${page.file}: missing og:image`)
  }
  const ogUrl = html.match(/property="og:url" content="([^"]+)"/)?.[1]
  if (ogUrl !== page.canonical) {
    throw new Error(
      `${page.file}: og:url ${JSON.stringify(ogUrl)}, expected ${JSON.stringify(page.canonical)}`
    )
  }
}

const { render, cleanup } = await loadRenderer()
try {
  for (const page of pages) {
    const filePath = path.join(dist, page.file)
    if (!fs.existsSync(filePath)) {
      throw new Error(`${page.file} missing — vite build did not emit it`)
    }
    const markup = resolveAssetTokens(render(page.route))
    if (!markup.includes("<h1")) {
      throw new Error(`${page.file}: render produced no h1`)
    }
    if (page.route === "/") {
      const h1 = markup.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/)?.[0] ?? ""
      const text = visibleText(h1)
      if (text !== HOME_H1) {
        throw new Error(
          `home H1 text is ${JSON.stringify(text)}, expected ${JSON.stringify(HOME_H1)}`
        )
      }
    }
    const html = inject(fs.readFileSync(filePath, "utf8"), markup)
    assertHead(html, page)
    fs.writeFileSync(filePath, html)
    console.log(
      `prerender: ${page.route} → dist/${page.file} (${markup.length} chars)`
    )
  }
} catch (error) {
  console.error("prerender:", error instanceof Error ? error.message : error)
  process.exitCode = 1
} finally {
  cleanup()
}
