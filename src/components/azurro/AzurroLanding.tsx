import { Fragment, useEffect, useRef, useState } from "react"
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react"
import { Check, Menu, X } from "lucide-react"
import logo from "@/assets/azurro-logo.png"
import markScoresheets from "@/assets/mark-scoresheets.png"
import markVaro1 from "@/assets/mark-varo1.png"
import loaderAnimation from "@/assets/loader.webp"
import { Footer } from "@/components/footer"
import { QuizModal } from "@/components/azurro/QuizModal"
import { WordRotate } from "@/components/ui/word-rotate"
import {
  AnimatedSpan,
  Terminal,
  TypingAnimation,
} from "@/components/ui/terminal"
import {
  EASE,
  fadeIn,
  fadeUp,
  fadeUpTight,
  gridCell,
  livePulse,
  overlay,
  overlayContent,
  stagger,
  unbookedCell,
  viewportEarly,
  viewportOnce,
} from "@/components/azurro/motion"

/** How long the loader holds before the confirmation takes over. */
const LOADER_MS = 5000

// "ground" first — it's what's in the DOM on first paint, so screenshots
// and link previews show the same word the title/meta description use.
const HERO_ROTATING_WORDS = ["ground", "court", "turf", "slot"]

const primaryBtn =
  "inline-flex items-center bg-primary text-primary-foreground text-sm font-semibold transition-opacity hover:opacity-85"
const outlineBtn =
  "inline-flex items-center border border-border text-foreground text-[13px] transition-colors hover:bg-secondary"
const navLink =
  "relative inline-flex min-h-9 items-center px-3 text-muted-foreground transition-colors hover:text-foreground " +
  "after:absolute after:inset-x-3 after:bottom-1 after:h-px after:origin-left after:scale-x-0 " +
  "after:bg-foreground after:transition-transform after:duration-300 " +
  "after:ease-[cubic-bezier(0.16,1,0.3,1)] hover:after:scale-x-100 " +
  "motion-reduce:after:transition-none"
// scroll-mt clears the sticky header on anchor jumps; each section's own top
// padding supplies the breathing room below it. The header is one row at every
// width now (66px, +1 rounding at the narrowest), so this offset no longer
// has to step at `nav` the way it did when the header itself changed height.
const sectionPad =
  "mx-auto max-w-[1200px] px-6 pt-[clamp(56px,9vw,96px)] scroll-mt-[77px]"
// Below sm the terminal is narrower than its own longest line — whitespace-pre
// there puts the tail of every line (the POST and its status) behind a nested
// horizontal scroll. break-all wraps at the column the way a real narrow
// terminal does; Chrome breaks after a hyphen no matter what, so wrapping on
// word boundaries would split in-roi anyway, just with a ragged edge.
const termLine =
  "font-mono whitespace-pre-wrap break-all sm:whitespace-pre sm:break-normal " +
  "text-[clamp(11px,2.2cqw,12px)] leading-[1.72]"
const mobileNavLink =
  "flex min-h-11 items-center border-b border-border px-1 text-[15px] text-muted-foreground " +
  "transition-colors last:border-b-0 hover:text-foreground"
const tap = { scale: 0.985 }

const NAV_LINKS = [
  { href: "#register", label: "Scoresheets" },
  { href: "#audit", label: "VAR-o1" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
]

const TIMES = ["17:00", "18:00", "19:00", "20:00", "21:00", "22:00"]

const OCCUPANCY_ROWS: { label: string; cells: ("empty" | "booked")[] }[] = [
  {
    label: "GROUND 1",
    cells: ["empty", "booked", "booked", "booked", "empty", "empty"],
  },
  {
    label: "GROUND 2",
    cells: ["booked", "booked", "empty", "booked", "booked", "empty"],
  },
  {
    label: "GROUND 3",
    cells: ["empty", "booked", "booked", "empty", "empty", "empty"],
  },
  {
    label: "GROUND 4",
    cells: ["booked", "empty", "booked", "booked", "booked", "empty"],
  },
]

// The catch can only land where the register shows nothing — that is the whole
// claim. So the empty cells, and only those, are the candidate positions.
const CATCH_SLOTS = OCCUPANCY_ROWS.flatMap((row, r) =>
  row.cells.flatMap((cell, c) => (cell === "empty" ? [[r, c] as const] : []))
)
// Opens on GROUND 3 / 21:00, the position this grid was designed around.
const FIRST_CATCH = Math.max(
  CATCH_SLOTS.findIndex(([r, c]) => r === 2 && c === 4),
  0
)
const CATCH_INTERVAL = 3600

const REGISTER_ITEMS = [
  {
    title: "Booking grid",
    desc: "48 half-hour slots, multi-turf groups, blocks and academies.",
  },
  {
    title: "Credits ledger",
    desc: "Who owes what, chased with a payment link instead of a WhatsApp message.",
  },
  {
    title: "Inventory",
    desc: "Sale and rent, carried forward, counted without a clipboard.",
  },
  {
    title: "Month-end close",
    desc: "Daily, sales and occupancy reports as PDFs, ready on the first.",
  },
]

const VAR_ITEMS = [
  {
    title: "Unbooked play",
    desc: "Ground was occupied. Nothing in the register.",
  },
  {
    title: "Booking mismatch",
    desc: "Play registered against a different court.",
  },
  { title: "Overtime play", desc: "Game ran past the slot it was booked for." },
]

/**
 * Bands, not tiers. Every band gets the same Scoresheets, the same VAR-o1 and
 * the same findings, so nothing here describes a feature set: the only thing
 * that changes across the three is the per-ground rate.
 */
/**
 * Shown once under the three bands rather than inside each. These are the
 * words already on the page, not a feature matrix: the point is that the list
 * is identical whichever band you land in.
 */
const INCLUDED = [
  "Scoresheets",
  "VAR-o1",
  "The same three findings",
  "First centre free for one month",
]

const BANDS = [
  { name: "Site", range: "1–15 audited grounds", rate: "₹1,800" },
  { name: "Chain", range: "16–40 audited grounds", rate: "₹1,300" },
  { name: "Estate", range: "41+ audited grounds", rate: "₹1,100" },
]

const OFFER_ITEMS = [
  {
    title: "One small PC",
    desc: "It sits next to your DVR or NVR. You buy it and you own it. We tell you exactly which one.",
  },
  {
    title: "Nothing else to buy",
    desc: "No new cameras, no rewiring, no register to set up first.",
  },
  {
    title: "Half a day to fit",
    desc: "Your staff keep working while we do it.",
  },
]

const CHECKLIST = [
  "Connect to your existing DVR or NVR",
  "Map every ground and slot",
  "Grade each ground, so you know which ones we can read",
  "Set up your grid and rates",
  "First report the next morning",
]

const FAQS = [
  {
    q: "Can you use my existing cameras?",
    a: "Yes. We connect to the DVR or NVR you already have, over RTSP. No new cameras, no rewiring.",
  },
  {
    q: "What is an audited ground?",
    a: "One VAR-o1 can read, with the camera sending. We grade every ground at install. If we can't see it, it isn't on the invoice.",
  },
  {
    q: "Most of my centres have one ground each.",
    a: "You still pay per ground. Thirty single-ground centres is thirty grounds, which is Chain, ₹39,000 a month. We don't charge per centre.",
  },
  {
    q: "What happens between bands?",
    a: "Your bill is the band rate, or the previous band's total at its maximum, whichever is higher. You never pay less by growing, and never more for crossing a line.",
  },
  {
    q: "Do the three plans include different things?",
    a: "No. Same register, same cameras, same three findings. The rate changes at 16 audited grounds and at 41.",
  },
  {
    q: "Will my staff actually use it?",
    a: "A booking takes seconds to enter, faster than writing it down. The grid is the only screen they need.",
  },
  {
    q: "Who can see my footage?",
    a: "You and your team. Azurro reads occupancy from your cameras and keeps the frames tied to your findings. Nothing else leaves your centre.",
  },
  {
    q: "What if you can't see one of my grounds?",
    a: "We grade every ground at install and tell you which ones we can read. It comes down to camera angle and how much of the ground sits in frame. You pay for audited grounds only.",
  },
  {
    q: "What happens in a month when you find nothing?",
    a: "Most months, that's what happens. Staff know the grounds are counted, so it stops. You still get proof we looked: every camera, every fifteen seconds, all month.",
  },
  {
    q: "When does the free month start?",
    a: "The morning your first centre goes live. Fitting the box doesn't start the clock.",
  },
  {
    q: "What happens on day 31?",
    a: "You go on Site, Chain or Estate from your audited count that month. Or you walk.",
  },
]

export function AzurroLanding() {
  // MotionConfig strips transforms for reduced-motion users but leaves opacity
  // running, so the looping animations on the page need their own opt-out.
  const reduceMotion = useReducedMotion()

  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  // Quiz, loader and confirmation are one sequence, so they share a single
  // stage rather than three booleans that could contradict each other.
  const [stage, setStage] = useState<"idle" | "quiz" | "loader" | "thanks">(
    "idle"
  )

  const openQuiz = (e: React.MouseEvent) => {
    e.preventDefault()
    setStage("quiz")
  }

  useEffect(() => {
    if (stage !== "loader") return
    const timer = setTimeout(() => setStage("thanks"), LOADER_MS)
    return () => clearTimeout(timer)
  }, [stage])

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

  // VAR-o1 keeps finding a new one. The catch moves between empty slots while
  // the grid is on screen, and holds still once it scrolls away.
  const gridRef = useRef<HTMLDivElement>(null)
  const gridInView = useInView(gridRef as React.RefObject<Element>, {
    amount: 0.3,
  })
  const [catchIndex, setCatchIndex] = useState(FIRST_CATCH)
  const [catchRow, catchCol] = CATCH_SLOTS[catchIndex]

  // On a phone the grid is wider than the screen and opens on the first four
  // slots, which leaves the catch — the only cell the mock exists to show —
  // off the right edge behind a swipe most people will not make. Nudge it into
  // view once, the first time the grid is looked at, and then leave the
  // scroll position alone so a reader who has swiped keeps their place.
  const scrollerRef = useRef<HTMLDivElement>(null)
  const nudged = useRef(false)
  useEffect(() => {
    if (!gridInView || nudged.current) return
    const scroller = scrollerRef.current
    const catchCell = scroller?.querySelector<HTMLElement>("[data-catch]")
    if (!scroller || !catchCell) return
    if (scroller.scrollWidth <= scroller.clientWidth) return
    nudged.current = true
    const target =
      catchCell.offsetLeft - (scroller.clientWidth - catchCell.offsetWidth) / 2
    scroller.scrollTo({
      left: Math.max(0, target),
      behavior: reduceMotion ? "auto" : "smooth",
    })
  }, [gridInView, reduceMotion])

  useEffect(() => {
    if (reduceMotion || !gridInView || CATCH_SLOTS.length < 2) return
    const move = setInterval(() => {
      setCatchIndex((current) => {
        let next = current
        while (next === current) {
          next = Math.floor(Math.random() * CATCH_SLOTS.length)
        }
        return next
      })
    }, CATCH_INTERVAL)
    return () => clearInterval(move)
  }, [reduceMotion, gridInView])

  return (
    <MotionConfig reducedMotion="user">
      {/* overflow-x-clip, not -hidden: `hidden` computes overflow-y to `auto`,
          which makes this div the sticky header's scroll container and kills
          the stick. `clip` contains the rails without creating one. */}
      <div className="relative z-0 min-h-full overflow-x-clip bg-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[-1] opacity-40"
        >
          <div className="relative mx-auto h-full max-w-[1200px]">
            {/* The two rules draw down on load, so the page sets its own margins. */}
            <motion.div
              className="absolute inset-y-0 left-0 w-px origin-top bg-border"
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.9, ease: EASE }}
            />
            <motion.div
              className="absolute inset-y-0 right-0 w-px origin-top bg-border"
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.9, ease: EASE }}
            />
          </div>
        </div>

        {/* Header — opacity only; a transform here would fight position: sticky. */}
        <motion.div
          className="sticky top-0 z-30 border-b border-border bg-background"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <div className="mx-auto flex max-w-[1200px] items-center gap-x-2 px-6 py-3 nav:gap-x-4">
            <div className="mr-auto flex items-center gap-[9px]">
              <span className="relative block h-7 w-5 overflow-hidden">
                <img
                  src={logo}
                  alt="Azurro"
                  className="absolute -top-[17px] -left-[21px] h-[62px] w-[62px]"
                />
              </span>
              <span className="font-display text-2xl leading-none font-bold tracking-[0.02em] text-foreground">
                AZURRO
              </span>
            </div>
            {/* Inline from `nav` up; below it these links live in the panel
                the hamburger opens, so this row is display:none there rather
                than just visually hidden. */}
            <div className="hidden items-center gap-1 text-[13px] nav:flex">
              {NAV_LINKS.map((link) => (
                <a key={link.href} href={link.href} className={navLink}>
                  {link.label}
                </a>
              ))}
            </div>
            <motion.a
              href="#contact"
              onClick={openQuiz}
              whileTap={tap}
              className={`${outlineBtn} min-h-10 px-3 font-medium whitespace-nowrap nav:px-3.5`}
            >
              See what we'd find
            </motion.a>
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen((open) => !open)}
              className="inline-flex size-10 shrink-0 items-center justify-center border border-border text-foreground transition-colors hover:bg-secondary nav:hidden"
            >
              {menuOpen ? (
                <X className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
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
                <nav className="mx-auto flex max-w-[1200px] flex-col px-6">
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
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

        {/* Hero — above the fold, so it staggers on mount rather than on scroll. */}
        <motion.section
          className="mx-auto max-w-[1200px] px-6 pt-[clamp(48px,8vw,96px)]"
          variants={stagger(0.08, 0.15)}
          initial="hidden"
          animate="visible"
        >
          <motion.div
            variants={fadeUp}
            className="mb-6 inline-flex items-center gap-2 bg-secondary px-3 py-[5px] text-xs text-muted-foreground"
          >
            <span className="block h-[5px] w-[5px] bg-foreground" />
            Half a day to install. Live the next morning.
          </motion.div>
          <motion.h1
            variants={fadeUp}
            className="mb-6 max-w-[24ch] text-[clamp(40px,7vw,88px)] leading-[0.92]"
          >
            Know what happened at every{" "}
            <WordRotate words={HERO_ROTATING_WORDS} duration={2800} /> today.
            {/* Its own line at every width — the first sentence is the claim,
                this one is what makes him the customer, and a natural wrap
                would put it anywhere depending on which word is rotating. */}
            <span className="block">Without being there.</span>
          </motion.h1>
          <motion.p
            variants={fadeUp}
            className="mb-8 max-w-[52ch] text-[clamp(17px,2vw,20px)] leading-[1.4] text-muted-foreground"
          >
            Your staff record the bookings. Your cameras confirm them. One
            message every morning: what came in, what&apos;s owed, and anything
            that doesn&apos;t add up.
          </motion.p>
          <motion.div
            variants={fadeUp}
            className="flex flex-wrap items-center gap-2"
          >
            <motion.a
              href="#contact"
              onClick={openQuiz}
              whileTap={tap}
              className={`${primaryBtn} min-h-11 px-[18px]`}
            >
              See what we'd find
            </motion.a>
            <motion.a
              href="https://app.azurro.co.in"
              target="_blank"
              rel="noopener noreferrer"
              whileTap={tap}
              className="inline-flex min-h-11 items-center px-1 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
            >
              Sign in
            </motion.a>
          </motion.div>
        </motion.section>

        {/* Occupancy grid mock */}
        <section className="mx-auto max-w-[1200px] px-6 pt-[clamp(40px,6vw,64px)]">
          <motion.div
            ref={gridRef}
            className="bg-card p-[clamp(16px,3vw,24px)] shadow-[inset_0_0_0_1px_var(--border)]"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportEarly}
          >
            <div className="flex flex-wrap items-center gap-2 pb-4">
              <span className="font-mono text-xs text-muted-foreground">
                SCORESHEETS · TODAY · OCCUPANCY
              </span>
              <motion.span
                variants={reduceMotion ? fadeIn : livePulse}
                className="ml-auto inline-flex bg-secondary px-1.5 py-px font-mono text-xs text-muted-foreground"
              >
                LIVE
              </motion.span>
            </div>

            {/* Six slots will not fit a phone at a legible size, so the grid
                scrolls. The two numbers are tied together: min-w minus the
                label column minus five gaps, over six, has to leave a cell wide
                enough for UNBOOKED (~50px of text). At 408px with a 20vw label
                that came to 48px and clipped the one cell the mock exists for. */}
            <div
              ref={scrollerRef}
              className="overflow-x-auto overscroll-x-contain"
            >
              <motion.div
                className="grid min-w-[440px] gap-1 font-mono text-[11px] text-muted-foreground"
                style={{
                  gridTemplateColumns:
                    "clamp(72px, 16vw, 110px) repeat(6, minmax(0, 1fr))",
                }}
                variants={{ hidden: {}, visible: {} }}
              >
                {/* The label column stays put while the slots scroll under it,
                    so a reader who has swiped to a later slot can still tell
                    which ground a row is. bg-card because the cells would
                    otherwise show through as they pass beneath. */}
                <span className="sticky left-0 z-10 bg-card" />
                {TIMES.map((t, i) => (
                  <motion.span
                    key={t}
                    variants={gridCell}
                    custom={i}
                    className="pb-1"
                  >
                    {t}
                  </motion.span>
                ))}

                {OCCUPANCY_ROWS.map((row, r) => (
                  <Fragment key={row.label}>
                    <motion.span
                      variants={gridCell}
                      custom={0}
                      className="sticky left-0 z-10 flex h-9 items-center bg-card"
                    >
                      {row.label}
                    </motion.span>
                    {row.cells.map((cell, i) => {
                      // The key carries the cell's state so a slot that gains or
                      // loses the catch remounts and replays its animation
                      // instead of silently swapping class names.
                      const isCatch = r === catchRow && i === catchCol
                      return isCatch ? (
                        <motion.div
                          key={`${i}-catch`}
                          data-catch=""
                          variants={unbookedCell}
                          className="flex h-9 items-center justify-center bg-primary text-[10px] tracking-[0.04em] text-primary-foreground"
                        >
                          UNBOOKED
                        </motion.div>
                      ) : (
                        <motion.div
                          key={`${i}-${cell}`}
                          variants={gridCell}
                          custom={i}
                          className={
                            cell === "booked"
                              ? "h-9 bg-secondary"
                              : "h-9 border border-border"
                          }
                        />
                      )
                    })}
                  </Fragment>
                ))}
              </motion.div>
            </div>
            {/* The grid only overflows below md, so the hint only shows there.
                A fade at the scroll edge was the alternative and it would hide
                the last slot at the end of the scroll — not acceptable on the
                one block that is meant to be read cell by cell. */}
            <p
              aria-hidden="true"
              className="pt-3 font-mono text-[10px] tracking-[0.04em] text-muted-foreground md:hidden"
            >
              SWIPE FOR LATER SLOTS →
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-4 font-mono text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <span className="block h-3 w-3 bg-secondary" />
                BOOKED &amp; CONFIRMED
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="block h-3 w-3 border border-border" />
                EMPTY
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="block h-3 w-3 bg-primary" />
                PLAY WITH NO BOOKING
              </span>
            </div>
            <p className="max-w-[52ch] pt-5 text-[15px] leading-[1.6] text-muted-foreground">
              Ten empty slots today. One played and never entered. Right now you
              wouldn&apos;t see either.
            </p>
          </motion.div>
        </section>

        {/* The two products, named and side by side. This is the only place the
            page says what we actually built, so it comes before either of the
            deeper sections and neither of them repeats its copy. */}
        <section className={sectionPad}>
          <motion.div
            variants={stagger()}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            <motion.div
              variants={fadeUpTight}
              className="mb-5 font-mono text-xs text-muted-foreground"
            >
              01 / WHAT WE BUILT
            </motion.div>
            <motion.h2
              variants={fadeUp}
              className="mb-4 max-w-[19ch] text-[clamp(34px,5vw,64px)] leading-none"
            >
              You already have cameras. You already have a register. Azurro
              makes them agree.
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="mb-10 text-[clamp(17px,2vw,20px)] leading-[1.4] text-muted-foreground"
            >
              You stop having to ask.
            </motion.p>
          </motion.div>

          <motion.div
            className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-2"
            variants={stagger(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            <motion.div
              variants={fadeUp}
              className="bg-card p-6 shadow-[inset_0_0_0_1px_var(--border)]"
            >
              <div className="mb-5 inline-flex bg-secondary px-1.5 py-px font-mono text-xs text-muted-foreground">
                THE REGISTER
              </div>
              <img
                src={markScoresheets}
                alt=""
                width={80}
                height={80}
                className="mb-4 block size-20 object-contain"
              />
              <h3 className="mb-3 text-[40px] leading-none">Scoresheets</h3>
              <p className="text-base leading-normal text-muted-foreground">
                Bookings, payments, credits, stock. Everything your centre takes
                in, entered as the day runs.
              </p>
            </motion.div>
            {/* The only card that leads anywhere. Setup is the first question
                every owner asks about the camera half, and the answer is far
                too long to sit on this page. */}
            <motion.a
              href="/how-it-works"
              variants={fadeUp}
              whileTap={tap}
              className="group flex flex-col bg-card p-6 shadow-[inset_0_0_0_1px_var(--border)] transition-colors hover:bg-secondary"
            >
              <div className="mb-5 inline-flex self-start bg-secondary px-1.5 py-px font-mono text-xs text-muted-foreground">
                THE CHECK
              </div>
              <img
                src={markVaro1}
                alt=""
                width={80}
                height={80}
                className="mb-4 block size-20 object-contain"
              />
              <h3 className="mb-3 text-[40px] leading-none">VAR-o1</h3>
              <p className="mb-5 text-base leading-normal text-muted-foreground">
                It watches the grounds and tells you what actually happened, not
                what was written down.
              </p>
              <span className="mt-auto inline-flex min-h-11 items-center font-mono text-xs text-muted-foreground transition-colors group-hover:text-foreground">
                HOW SETUP WORKS →
              </span>
            </motion.a>
          </motion.div>
        </section>

        {/* Scoresheets in detail — ahead of the audit, because it is the half
            that gets adopted first and the half the audit compares against. */}
        <section id="register" className={sectionPad}>
          <motion.div
            variants={stagger()}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            <motion.div
              variants={fadeUpTight}
              className="mb-5 font-mono text-xs text-muted-foreground"
            >
              02 / SCORESHEETS
            </motion.div>
            <motion.h2
              variants={fadeUp}
              className="mb-6 max-w-[20ch] text-[clamp(34px,5vw,64px)] leading-none"
            >
              The half you&apos;d buy without believing anything about cameras.
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="mb-10 max-w-[52ch] text-base leading-[1.6] text-muted-foreground"
            >
              A booking takes seconds to enter, faster than writing it down.
              Credits stop living in a WhatsApp thread. Stock stops living on a
              clipboard. And the month closes itself, so you stop asking your
              manager for numbers.
            </motion.p>
          </motion.div>

          <motion.div
            className="bg-card shadow-[inset_0_0_0_1px_var(--border)]"
            variants={stagger(0.09)}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            {REGISTER_ITEMS.map((item, i) => (
              <motion.div
                key={item.title}
                variants={fadeUpTight}
                className={`grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-x-6 gap-y-2 px-6 py-5 ${
                  i < REGISTER_ITEMS.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="block h-1.5 w-1.5 bg-foreground" />
                  <span className="text-[15px] font-medium text-foreground">
                    {item.title}
                  </span>
                </div>
                <p className="text-[15px] leading-[1.6] text-muted-foreground">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* The check */}
        <section id="audit" className={sectionPad}>
          <motion.div
            variants={stagger()}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            <motion.div
              variants={fadeUpTight}
              className="mb-5 font-mono text-xs text-muted-foreground"
            >
              03 / VAR-O1
            </motion.div>
            <motion.h2
              variants={fadeUp}
              className="mb-4 max-w-[20ch] text-[clamp(34px,5vw,64px)] leading-none"
            >
              Three findings, and one we refuse to make.
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="mb-10 text-[clamp(17px,2vw,20px)] leading-[1.4] text-muted-foreground"
            >
              Every one of them comes from something the cameras saw.
            </motion.p>
          </motion.div>

          <motion.div
            className="bg-card shadow-[inset_0_0_0_1px_var(--border)]"
            variants={stagger(0.09)}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            {VAR_ITEMS.map((item, i) => (
              <motion.div
                key={item.title}
                variants={fadeUpTight}
                className={`grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-x-6 gap-y-2 px-6 py-5 ${
                  i < VAR_ITEMS.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="block h-1.5 w-1.5 bg-foreground" />
                  <span className="text-[15px] font-medium text-foreground">
                    {item.title}
                  </span>
                </div>
                <p className="text-[15px] leading-[1.6] text-muted-foreground">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="mt-2 bg-card p-6 shadow-[inset_0_0_0_1px_var(--border)]"
          >
            <div className="mb-5 inline-flex bg-secondary px-1.5 py-px font-mono text-xs text-muted-foreground">
              WHAT WE DON&apos;T CLAIM
            </div>
            <p className="mb-3 max-w-[62ch] text-base leading-[1.6] text-muted-foreground">
              We flag what the cameras actually saw: a ground occupied with
              nothing in the register. We never flag an empty ground as a missed
              booking. At our detection rates that would be a guess with
              somebody&apos;s name on it.
            </p>
            <p className="max-w-[62ch] text-base leading-[1.6] text-muted-foreground">
              Where a camera cannot see enough of a ground, we say so. We grade
              every ground before install, so you find out then and not six
              months later.
            </p>
          </motion.div>
        </section>

        {/* The empty month — the report he gets in most months, and the reason
            the subscription is worth keeping once the theft has stopped. */}
        <section className={sectionPad}>
          <motion.div
            variants={stagger()}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            <motion.div
              variants={fadeUpTight}
              className="mb-5 font-mono text-xs text-muted-foreground"
            >
              04 / MOST MONTHS
            </motion.div>
            <motion.h2
              variants={fadeUp}
              className="mb-4 max-w-[18ch] text-[clamp(34px,5vw,64px)] leading-none"
            >
              Most months, we find nothing. That&apos;s the point.
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="mb-4 max-w-[46ch] text-[clamp(17px,2vw,20px)] leading-[1.4] text-foreground"
            >
              Staff know the grounds are counted. So it stops, usually inside
              the first month.
            </motion.p>
            <motion.p
              variants={fadeUp}
              className="max-w-[58ch] text-base leading-[1.6] text-muted-foreground"
            >
              What you keep paying for is proof that we looked: nine of nine
              cameras alive, a count every fifteen seconds, all month. A clean
              report that can&apos;t tell clean from we weren&apos;t watching is
              worth nothing. Ours says which.
            </motion.p>
          </motion.div>

          <motion.div
            className="mt-[clamp(36px,5vw,56px)] flex flex-wrap items-center gap-[clamp(28px,4vw,56px)]"
            variants={stagger(0.12)}
            initial="hidden"
            whileInView="visible"
            viewport={viewportEarly}
          >
            <motion.p
              variants={fadeUp}
              className="max-w-[460px] flex-[1_1_300px] text-[clamp(19px,2.2vw,24px)] leading-[1.35] text-foreground"
            >
              Every flag comes with the run it came from: the ground, the time,
              and what the cameras counted. Enough to put in front of the person
              it concerns.
            </motion.p>
            {/* Terminal runs its own typing sequence off its own inView check;
                this wrapper only handles the reveal. */}
            <motion.div variants={fadeUp} className="flex-[1.4_1_420px]">
              <Terminal
                loop={!reduceMotion}
                loopDelay={5200}
                className="[container-type:inline-size] h-auto max-h-none w-full max-w-none rounded-none border-border bg-card [&>pre]:min-h-[calc(17.2em_+_40px)] [&>pre]:p-[clamp(10px,1.6cqw,20px)] [&>pre]:text-[clamp(11px,2.2cqw,12px)] [&>pre>code]:gap-y-0"
              >
                <AnimatedSpan
                  className={`${termLine} tracking-[0.04em] text-muted-foreground`}
                >
                  varo · terna-nerul
                </AnimatedSpan>
                <TypingAnimation
                  duration={26}
                  className={`${termLine} text-foreground`}
                >
                  {"> varo run --interval 15"}
                </TypingAnimation>
                <AnimatedSpan className={`${termLine} text-muted-foreground`}>
                  {"VAR-O1  0.2.0  yolo11m  9 cameras  interval 15s"}
                </AnimatedSpan>
                <AnimatedSpan className={`${termLine} text-muted-foreground`}>
                  {
                    "health  cameras 9/9   spool 0   token ok   last ingest 0.4s"
                  }
                </AnimatedSpan>
                <AnimatedSpan
                  className={`${termLine} mt-[1.72em] text-green-500`}
                >
                  {"  GR1   14:02:18   people 6   slot 19:00   occupied"}
                </AnimatedSpan>
                <AnimatedSpan className={`${termLine} text-green-500`}>
                  {"  GR2   14:02:18   people 0   slot 19:00   empty"}
                </AnimatedSpan>
                <AnimatedSpan className={`${termLine} text-green-500`}>
                  {"  GR3   14:02:19   people 4   slot 19:00   occupied"}
                </AnimatedSpan>
                <AnimatedSpan className={`${termLine} text-green-500`}>
                  {"  PB3   14:02:19   people 0   slot 19:00   empty"}
                </AnimatedSpan>
                <TypingAnimation
                  duration={26}
                  className={`${termLine} mt-[1.72em] text-foreground`}
                >
                  {"> varo slot --date 12-09"}
                </TypingAnimation>
                <AnimatedSpan className={`${termLine} text-blue-500`}>
                  {
                    "  GR3  21:00   occupied 72%   peak 5   samples 87   REVENUE_LEAK"
                  }
                </AnimatedSpan>
                <AnimatedSpan className={`${termLine} text-muted-foreground`}>
                  {"  9 grounds · 5,760 samples · 1 finding"}
                </AnimatedSpan>
              </Terminal>
            </motion.div>
          </motion.div>
        </section>

        {/* Getting started */}
        <section className={sectionPad}>
          <motion.div
            variants={stagger()}
            initial="hidden"
            whileInView="visible"
            viewport={viewportEarly}
          >
            <motion.div
              variants={fadeUpTight}
              className="mb-5 font-mono text-xs text-muted-foreground"
            >
              05 / GETTING STARTED
            </motion.div>
            <div className="flex flex-wrap items-start gap-[clamp(28px,4vw,56px)]">
              <motion.div
                variants={fadeUp}
                className="max-w-[460px] flex-[1_1_300px]"
              >
                <h2 className="mb-5 text-[clamp(34px,5vw,64px)] leading-none">
                  Half a day per centre.
                </h2>
                <p className="mb-4 text-[clamp(17px,2vw,20px)] leading-[1.4] text-muted-foreground">
                  We connect your existing cameras, map every ground and set up
                  your grid. Your staff keep working while we do it.
                </p>
                <p className="text-[clamp(17px,2vw,20px)] leading-[1.4] text-foreground">
                  You&apos;re live the next morning.
                </p>
              </motion.div>
              <motion.div
                variants={fadeUp}
                className="flex-[1.4_1_420px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--border)]"
              >
                <div className="mb-4 font-mono text-xs text-muted-foreground">
                  INSTALL CHECKLIST
                </div>
                <motion.div
                  variants={stagger(0.07)}
                  className="flex flex-col gap-3"
                >
                  {CHECKLIST.map((step, i) => (
                    <motion.div
                      key={step}
                      variants={fadeUpTight}
                      className="flex items-baseline gap-3"
                    >
                      <span className="font-mono text-xs text-foreground">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-[15px]">{step}</span>
                    </motion.div>
                  ))}
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        </section>

        {/* More than one centre — the reason this buyer is on the page at all,
            and the reason he expands rather than churns. */}
        <section className={sectionPad}>
          <motion.div
            variants={stagger()}
            initial="hidden"
            whileInView="visible"
            viewport={viewportEarly}
          >
            <motion.div
              variants={fadeUpTight}
              className="mb-5 font-mono text-xs text-muted-foreground"
            >
              06 / MORE THAN ONE CENTRE
            </motion.div>
            <div className="flex flex-wrap items-start gap-[clamp(28px,4vw,56px)]">
              <motion.div
                variants={fadeUp}
                className="max-w-[520px] flex-[1_1_320px]"
              >
                <h2 className="mb-5 text-[clamp(34px,5vw,64px)] leading-none">
                  You can&apos;t be in two places at once.
                </h2>
                <p className="text-[clamp(17px,2vw,20px)] leading-[1.4] text-muted-foreground">
                  Six centres, one screen.
                </p>
              </motion.div>
              <motion.div
                variants={fadeUp}
                className="flex-[1.2_1_380px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--border)]"
              >
                <p className="mb-3 max-w-[52ch] text-base leading-[1.6] text-muted-foreground">
                  Compare a ground at one centre against the same ground at
                  another. When one runs thirty percent below its twin,
                  that&apos;s usually a manager question, not a market one.
                </p>
                <p className="max-w-[52ch] text-base leading-[1.6] text-foreground">
                  Every ground you own counts toward one rate. More grounds,
                  lower rate, one invoice.
                </p>
              </motion.div>
            </div>
          </motion.div>
        </section>

        {/* Pricing */}
        <section id="pricing" className={sectionPad}>
          <motion.div
            variants={stagger()}
            initial="hidden"
            whileInView="visible"
            viewport={viewportEarly}
          >
            <motion.div
              variants={fadeUpTight}
              className="mb-5 font-mono text-xs text-muted-foreground"
            >
              07 / PRICING
            </motion.div>
            <div className="flex flex-wrap items-start gap-[clamp(28px,4vw,56px)]">
              <motion.div
                variants={fadeUp}
                className="max-w-[460px] flex-[1_1_300px]"
              >
                <h2 className="mb-5 text-[clamp(34px,5vw,64px)] leading-none">
                  Per audited ground, per month.
                </h2>
                <p className="max-w-[46ch] text-[clamp(17px,2vw,20px)] leading-[1.4] text-muted-foreground">
                  You pay for grounds we can read. If we can&apos;t read one, we
                  say so before install and it stays off the invoice.
                </p>
              </motion.div>
            </div>

            {/* Three bands, equal weight. Nothing is promoted, badged or
                highlighted: they differ only by rate, and any visual emphasis
                would imply a feature difference that does not exist. One
                column below md so the rate stays legible on a phone. */}
            <motion.div
              className="mt-[clamp(28px,4vw,48px)] grid gap-2 md:grid-cols-3"
              variants={stagger(0.09)}
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
            >
              {BANDS.map((band) => (
                <motion.div
                  key={band.name}
                  variants={fadeUp}
                  className="flex flex-col bg-card p-[clamp(24px,3vw,32px)] shadow-[inset_0_0_0_1px_var(--border)]"
                >
                  <h3 className="mb-2 text-[clamp(28px,3.2vw,36px)] leading-none">
                    {band.name}
                  </h3>
                  <p className="mb-8 text-[15px] leading-[1.6] text-muted-foreground">
                    {band.range}
                  </p>
                  <div className="mt-auto">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-display text-[clamp(46px,4.6vw,68px)] leading-[0.95] text-foreground tabular-nums">
                        {band.rate}
                      </span>
                      <span className="text-[15px] whitespace-nowrap text-muted-foreground">
                        / ground
                      </span>
                    </div>
                    <p className="mt-2 font-mono text-xs text-muted-foreground">
                      BILLED MONTHLY
                    </p>
                    <motion.a
                      href="#contact"
                      onClick={openQuiz}
                      whileTap={tap}
                      className={`${outlineBtn} mt-7 min-h-12 w-full justify-center px-4 font-medium`}
                    >
                      See if your centre fits
                    </motion.a>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* One shared list, not three. Every band gets exactly the same
                thing, so a per-card checklist would draw a comparison that
                does not exist. */}
            <motion.div
              className="mt-2 bg-card p-[clamp(24px,3vw,32px)] shadow-[inset_0_0_0_1px_var(--border)]"
              variants={stagger(0.07)}
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
            >
              <motion.div
                variants={fadeUpTight}
                className="mb-5 font-mono text-xs text-muted-foreground"
              >
                ON EVERY BAND
              </motion.div>
              <motion.div
                variants={stagger(0.07)}
                className="grid gap-x-10 gap-y-4 sm:grid-cols-2"
              >
                {INCLUDED.map((item) => (
                  <motion.div
                    key={item}
                    variants={fadeUpTight}
                    className="flex items-center gap-3"
                  >
                    <Check className="size-4 shrink-0 text-foreground" />
                    <span className="text-[15px] text-foreground">{item}</span>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            <motion.div
              className="mt-[clamp(24px,3vw,36px)] flex flex-col gap-4"
              variants={stagger(0.09)}
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
            >
              <motion.p
                variants={fadeUpTight}
                className="max-w-[62ch] text-base leading-[1.6] text-muted-foreground"
              >
                Same Scoresheets, same VAR-o1, same findings on all three. The
                plan is how many grounds you have, not which features you get.
              </motion.p>
              <motion.p
                variants={fadeUpTight}
                className="max-w-[62ch] text-base leading-[1.6] text-muted-foreground"
              >
                We charge per ground, never per centre. One ground at a school
                is one ground. Thirty of them is thirty grounds, at the Chain
                rate, on one invoice.
              </motion.p>
              <motion.p
                variants={fadeUpTight}
                className="max-w-[62ch] text-base leading-[1.6] text-foreground"
              >
                First centre free for one month. No setup fee, no lock-in on the
                cameras you already own.
              </motion.p>
            </motion.div>
          </motion.div>
        </section>

        {/* FAQ */}
        <section id="faq" className={sectionPad}>
          <motion.div
            variants={stagger(0.09)}
            initial="hidden"
            whileInView="visible"
            viewport={viewportEarly}
          >
            <motion.div
              variants={fadeUpTight}
              className="mb-5 font-mono text-xs text-muted-foreground"
            >
              08 / FAQ
            </motion.div>
            <div className="-mx-6 flex flex-col border-t border-border">
              {FAQS.map((faq) => (
                <motion.div
                  key={faq.q}
                  variants={fadeUpTight}
                  className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-x-[clamp(32px,5vw,64px)] gap-y-4 border-b border-border px-6 py-7"
                >
                  <h3 className="text-[clamp(26px,3vw,32px)] leading-[1.1]">
                    {faq.q}
                  </h3>
                  <p className="text-base leading-normal text-muted-foreground">
                    {faq.a}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* Contact */}
        <section id="contact" className={sectionPad}>
          <motion.div
            className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] items-start gap-[clamp(32px,5vw,64px)] bg-card px-[clamp(24px,4vw,48px)] py-[clamp(32px,5vw,64px)] shadow-[inset_0_0_0_1px_var(--border)]"
            variants={stagger(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            <motion.div variants={fadeUp}>
              <div className="mb-5 inline-flex bg-secondary px-1.5 py-px font-mono text-xs text-muted-foreground">
                THE OFFER
              </div>
              <h2 className="mb-5 max-w-[13ch] text-[clamp(36px,5.4vw,72px)] leading-none">
                One centre, one month, free.
              </h2>
              <p className="mb-3 max-w-[46ch] text-[clamp(17px,2vw,20px)] leading-[1.4] text-muted-foreground">
                VAR-o1 reads every ground at your centre for a month. At the end
                you get every slot where we saw play, ground by ground, hour by
                hour. These are the slots we&apos;re sure about: where we
                counted people, people were there.
              </p>
              <p className="mb-3 max-w-[46ch] text-[15px] leading-[1.6] text-muted-foreground">
                You also find out which of your grounds we can read properly.
                Better to know that now than after an invoice.
              </p>
              <p className="mb-3 max-w-[46ch] text-[15px] leading-[1.6] text-foreground">
                On day 31 you pick a plan from your audited count. If it
                isn&apos;t for you, nothing carries over.
              </p>
              <p className="max-w-[46ch] text-[15px] leading-[1.6] text-muted-foreground opacity-75">
                We&apos;ll ask for your name, phone, business, city, and how
                many centres and grounds you run.
              </p>
            </motion.div>
            <motion.div
              variants={fadeUp}
              className="flex flex-col items-start gap-6"
            >
              <div className="w-full">
                <div className="mb-4 font-mono text-xs text-muted-foreground">
                  WHAT IT TAKES
                </div>
                <div className="flex flex-col">
                  {OFFER_ITEMS.map((item, i) => (
                    <div
                      key={item.title}
                      className={`flex flex-col gap-1 py-4 ${
                        i === 0 ? "border-t border-border" : ""
                      } border-b border-border`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="block h-1.5 w-1.5 bg-foreground" />
                        <span className="text-[15px] font-medium text-foreground">
                          {item.title}
                        </span>
                      </div>
                      <p className="text-[15px] leading-[1.6] text-muted-foreground">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex w-full flex-col items-start gap-3">
                <motion.a
                  href="mailto:hello@azurro.in?subject=Demo%20request"
                  onClick={openQuiz}
                  whileTap={tap}
                  className={`${primaryBtn} min-h-12 w-full max-w-[360px] justify-center px-[18px]`}
                >
                  See if your centre fits
                </motion.a>
                <span className="font-mono text-xs text-muted-foreground">
                  WE CAN TAKE THREE CENTRES THIS QUARTER
                </span>
                <a
                  href="mailto:hello@azurro.in"
                  className="inline-flex min-h-11 items-center font-mono text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                >
                  hello@azurro.in
                </a>
              </div>
            </motion.div>
          </motion.div>
        </section>

        <Footer />

        <QuizModal
          open={stage === "quiz"}
          onClose={() => setStage("idle")}
          onDone={() => setStage("loader")}
        />

        {/* mode="wait" holds the incoming state until the outgoing one has
            finished leaving, so the loader and the confirmation never overlap
            mid-fade. */}
        <AnimatePresence mode="wait">
          {stage === "loader" && (
            <motion.div
              key="loader"
              role="status"
              aria-label="Submitting"
              variants={overlay}
              initial="hidden"
              animate="visible"
              exit="exit"
              // Pure black rather than --background (#0a0a0a): the animation
              // has black baked into its frames, and the 10/255 gap reads as a
              // visible square around it.
              className="fixed inset-0 z-[60] flex items-center justify-center bg-black"
            >
              <motion.img
                variants={overlayContent}
                src={loaderAnimation}
                alt=""
                className="max-h-[20vh] w-auto max-w-full"
              />
            </motion.div>
          )}

          {stage === "thanks" && (
            <motion.div
              key="thanks"
              role="dialog"
              aria-modal="true"
              aria-label="Thanks"
              variants={overlay}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-0 z-[60] flex items-center justify-center bg-background/80 p-6"
              onClick={() => setStage("idle")}
            >
              <motion.div
                variants={overlayContent}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm border border-border bg-background p-8 text-center"
              >
                <p className="text-xl leading-snug text-foreground">Got it.</p>
                <p className="mt-2 text-base leading-normal text-muted-foreground">
                  We'll call within one working day.
                </p>
                <button
                  type="button"
                  onClick={() => setStage("idle")}
                  className={`${primaryBtn} mt-6 justify-center px-[22px] py-[14px]`}
                >
                  Close
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  )
}
