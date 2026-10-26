import { useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Menu, X } from "lucide-react"

import { EASE } from "@/components/azurro/motion"
import { cn } from "@/lib/utils"

const NAV_LINKS = [
  { href: "#register", label: "Scoresheets" },
  { href: "#audit", label: "VAR-o1" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
]

const outlineBtn =
  "inline-flex items-center border border-border text-foreground text-[13px] transition-colors hover:bg-secondary"
const navLink =
  "relative inline-flex min-h-9 items-center px-3 text-muted-foreground transition-colors hover:text-foreground " +
  "after:absolute after:inset-x-3 after:bottom-1 after:h-px after:origin-left after:scale-x-0 " +
  "after:bg-foreground after:transition-transform after:duration-300 " +
  "after:ease-[cubic-bezier(0.16,1,0.3,1)] hover:after:scale-x-100 " +
  "motion-reduce:after:transition-none"
const mobileNavLink =
  "flex min-h-11 items-center border-b border-border px-1 text-[15px] text-muted-foreground " +
  "transition-colors last:border-b-0 hover:text-foreground"
const tap = { scale: 0.985 }

interface NavbarProps {
  /**
   * Prefix for the in-page anchors. Empty on the landing page so they stay
   * same-document scrolls; "/" on a sub-page, where they have to navigate
   * home first before the anchor means anything.
   */
  base?: string
  /**
   * Opens the quiz on pages that mount one. Without it the button is a plain
   * link to the landing page's contact section.
   */
  onCta?: (e: React.MouseEvent) => void
  /** The page's content width, so the wordmark lines up with it. */
  width?: string
}

/** The one header every page uses. */
export function Navbar({
  base = "",
  onCta,
  width = "max-w-[1200px]",
}: NavbarProps) {
  const reduceMotion = useReducedMotion()
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  // The panel only exists below `nav`; resizing past it (rotating a tablet,
  // widening a window) must drop the open state too, or a hidden trigger
  // leaves stale "expanded" state on the desktop nav for a11y tools to trip on.
  useEffect(() => {
    const query = window.matchMedia(
      `(min-width: ${getComputedStyle(document.documentElement).getPropertyValue("--breakpoint-nav")})`
    )
    const onChange = () => setMenuOpen(false)
    query.addEventListener("change", onChange)
    return () => query.removeEventListener("change", onChange)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [menuOpen])

  return (
    // Opacity only; a transform here would fight position: sticky.
    <motion.div
      className="sticky top-0 z-30 border-b border-border bg-background"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: EASE }}
    >
      <div
        className={cn(
          "mx-auto flex items-center gap-x-2 px-6 py-3 nav:gap-x-4",
          width
        )}
      >
        <a
          href="/"
          className="mr-auto inline-flex min-h-11 items-center nav:min-h-10"
        >
          <span className="font-display text-2xl leading-none font-bold tracking-[0.02em] text-foreground">
            AZURRO
          </span>
        </a>
        {/* Inline from `nav` up; below it these links live in the panel the
            hamburger opens, so this row is display:none there rather than
            just visually hidden. */}
        <div className="hidden items-center gap-1 text-[13px] nav:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={base + link.href} className={navLink}>
              {link.label}
            </a>
          ))}
        </div>
        <motion.a
          href={`${base}#contact`}
          onClick={onCta}
          whileTap={tap}
          className={`${outlineBtn} min-h-11 px-3 font-medium whitespace-nowrap nav:min-h-10 nav:px-3.5`}
        >
          See what we'd find
        </motion.a>
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-flex size-11 shrink-0 items-center justify-center border border-border text-foreground transition-colors hover:bg-secondary nav:hidden"
        >
          {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.div
            id="mobile-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.25, ease: EASE }}
            className="overflow-hidden border-t border-border nav:hidden"
          >
            <nav className={cn("mx-auto flex flex-col px-6", width)}>
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={base + link.href}
                  onClick={closeMenu}
                  className={mobileNavLink}
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
