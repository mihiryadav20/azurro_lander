/**
 * Prerends the landing page into dist/index.html after vite build.
 *
 * Why: the Worker serves static assets with no SPA fallback and nothing else
 * renders the page, so crawlers, link previews and curl would otherwise see an
 * empty #root. This bundles src/ssr/entry.tsx with rolldown, renders with
 * react-dom/server, and injects the markup into the built index.html.
 *
 * Asset imports are stubbed with tokens ("__ASSET:mark-scoresheets.png__") and
 * re-pointed to the hashed files vite emitted into dist/assets, so
 * react-dom/server output carries real image URLs. React hydrates this markup
 * at runtime (main.tsx uses hydrateRoot when children are present).
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
)
const dist = path.join(root, "dist")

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

async function renderStaticMarkup() {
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
  await bundle.close()
  try {
    const mod = await import(pathToFileURL(tmp).href)
    return mod.render()
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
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

const index = path.join(dist, "index.html")
if (!fs.existsSync(index)) {
  console.error("prerender: dist/index.html missing — run vite build first")
  process.exit(1)
}

const markup = resolveAssetTokens(await renderStaticMarkup())

// The target is exactly what vite emits for the mount point: <div id="root"></div>
const marker = '<div id="root"></div>'
const endMarker = "<!--azurro-prerender-end-->"
let html = fs.readFileSync(index, "utf8")
if (!html.includes(marker)) {
  // Already prerendered: rebuild between the mount point and our end marker.
  const start = html.indexOf('<div id="root">')
  const end = html.indexOf(endMarker)
  if (start === -1 || end === -1) {
    console.error(
      "prerender: could not find <div id=\"root\"></div> in dist/index.html"
    )
    process.exit(1)
  }
  html = html.slice(0, start) + html.slice(end + endMarker.length)
}

fs.writeFileSync(
  index,
  html.replace(
    marker,
    `<div id="root">${markup}</div>${endMarker}`
  )
)
console.log(
  `prerender: injected ${markup.length} chars of markup into dist/index.html`
)
