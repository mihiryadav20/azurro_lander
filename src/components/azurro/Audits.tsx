import { useEffect, useState } from "react"
import { AnimatePresence, MotionConfig, motion } from "motion/react"

import logo from "@/assets/azurro-logo.png"
import loaderAnimation from "@/assets/loader.webp"
import { Footer } from "@/components/footer"
import { QuizModal } from "@/components/azurro/QuizModal"
import { overlay, overlayContent } from "@/components/azurro/motion"

/** How long the loader holds before the confirmation takes over. */
const LOADER_MS = 5000

const primaryBtn =
  "inline-flex items-center bg-primary text-primary-foreground text-sm font-semibold transition-opacity hover:opacity-85"

/**
 * Same document system as how-it-works: one measured column beside a mono
 * index rail, separation by hairline rule, hierarchy from the type scale.
 *
 * The constants and the Section helper are copied from HowItWorks.tsx rather
 * than imported, because that file is out of scope for this change and hoisting
 * them into a shared module would mean editing it. The copies differ in one
 * way: no motion. This page's body is static by design, so the stagger and
 * fade variants are dropped and the wrappers are plain elements.
 */
const shell = "mx-auto w-full max-w-[1100px] px-6"
const sectionRow =
  "grid gap-x-[clamp(24px,5vw,72px)] gap-y-6 lg:grid-cols-[minmax(0,150px)_minmax(0,1fr)]"
const railLabel =
  "font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase lg:sticky lg:top-[92px] lg:self-start"
/** Reading measure. Body never runs wider than this; headings may. */
const measure = "max-w-[62ch]"
const body = `${measure} text-[17px] leading-[1.65] text-muted-foreground`
const lede = `${measure} text-[clamp(19px,2.1vw,25px)] leading-[1.4] text-foreground`

const STEPS = [
  "The cameras on site record whether each court is in use. Only a person count leaves your premises. No video is uploaded or stored.",
  "We compare that against your bookings, slot by slot.",
  "When a court was in use and nothing was booked, you get a flag with the evidence behind it.",
]

/**
 * Each line is one claim in two sentences: what we don't do, then what we do
 * instead. The first carries the weight, so it takes the foreground colour and
 * the second stays muted. Same statement, so it stays one paragraph.
 */
const DISCLAIMERS = [
  ["We don't replace your booking system.", "We work alongside it."],
  ["We don't let AI decide.", "Every flag comes from fixed, auditable rules."],
  [
    "We don't flag no-shows.",
    "If a court was booked and sat empty, we stay quiet.",
  ],
] as const

/** A rule, the index rail, and the measured column. */
function Section({
  label,
  children,
}: {
  /** Omitted on the closing call to action, which carries no section heading. */
  label?: string
  children: React.ReactNode
}) {
  return (
    <section className={`${shell} pt-[clamp(64px,10vw,132px)]`}>
      <div
        className={`${sectionRow} border-t border-border pt-[clamp(28px,4vw,48px)]`}
      >
        {label ? <h2 className={railLabel}>{label}</h2> : <div aria-hidden />}
        <div>{children}</div>
      </div>
    </section>
  )
}

export function Audits() {
  const [stage, setStage] = useState<"idle" | "quiz" | "loader" | "thanks">(
    "idle"
  )

  useEffect(() => {
    if (stage !== "loader") return
    const timer = setTimeout(() => setStage("thanks"), LOADER_MS)
    return () => clearTimeout(timer)
  }, [stage])

  return (
    <MotionConfig reducedMotion="user">
      <div className="overflow-x-clip">
        {/* Same header as how-it-works, minus its call to action button: the
            design direction for this page asks for a single, restrained CTA,
            and that one sits at the end of the document. */}
        <div className="sticky top-0 z-30 border-b border-border bg-background">
          <div className="mx-auto flex max-w-[1100px] items-center gap-x-2 px-6 py-3">
            <a
              href="/"
              className="mr-auto inline-flex min-h-11 items-center gap-[9px]"
            >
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
            </a>
          </div>
        </div>

        {/* Masthead. The headline is the largest thing on the page by a clear
            margin; the line under it is a paragraph, not a heading. */}
        <section className={`${shell} pt-[clamp(56px,10vw,120px)]`}>
          <h1 className="mb-[clamp(20px,3.5vw,36px)] max-w-[22ch] text-[clamp(36px,7.4vw,84px)] leading-[0.94]">
            Your booking system can only check the bookings that were entered.
          </h1>
          <p
            className={`${measure} text-[clamp(21px,2.7vw,31px)] leading-[1.24] text-foreground`}
          >
            Azurro audits the games that weren&apos;t.
          </p>
        </section>

        <Section label="The gap">
          <p className={body}>
            At most venues, the same person takes the booking and collects the
            cash. If a game is never entered, it is missing from both the
            bookings and the payments. Reconciling those two records cannot find
            it, because it was never written down.
          </p>
        </Section>

        <Section label="How it works">
          {/* Large numerals are the anchor, so the list drops its markers and
              sets them in the display face instead. */}
          <ol className="flex list-none flex-col gap-[clamp(24px,3.5vw,40px)]">
            {STEPS.map((step, i) => (
              <li
                key={step}
                className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-[clamp(16px,2.5vw,28px)]"
              >
                <span
                  aria-hidden
                  className="font-display text-[clamp(38px,6vw,64px)] leading-[0.8] text-foreground tabular-nums"
                >
                  {i + 1}
                </span>
                <p className="max-w-[58ch] text-[17px] leading-[1.65] text-muted-foreground">
                  {step}
                </p>
              </li>
            ))}
          </ol>
          <a
            href="/how-it-works"
            className="mt-[clamp(28px,4vw,44px)] inline-flex min-h-11 items-center font-mono text-[13px] text-muted-foreground transition-colors hover:text-foreground"
          >
            Installation details →
          </a>
        </Section>

        <Section label="What we don't do">
          <div className="flex flex-col gap-[clamp(16px,2.2vw,24px)]">
            {DISCLAIMERS.map(([claim, rest]) => (
              <p
                key={claim}
                className={`${measure} text-[17px] leading-[1.65]`}
              >
                <span className="text-foreground">{claim}</span>{" "}
                <span className="text-muted-foreground">{rest}</span>
              </p>
            ))}
          </div>
        </Section>

        <Section label="Who it's for">
          <p className={lede}>
            Multi-venue operators whose management can&apos;t be on site every
            day.
          </p>
        </Section>

        <Section>
          <button
            type="button"
            onClick={() => setStage("quiz")}
            className={`${primaryBtn} min-h-11 px-[22px]`}
          >
            Talk to us
          </button>
        </Section>

        <div className="pt-[clamp(48px,8vw,96px)]">
          <Footer base="/" />
        </div>

        <QuizModal
          open={stage === "quiz"}
          onClose={() => setStage("idle")}
          onDone={() => setStage("loader")}
        />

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
              className="fixed inset-0 z-[60] flex items-center justify-center bg-black"
            >
              <motion.img
                variants={overlayContent}
                src={loaderAnimation}
                alt=""
                className="h-auto w-[min(78vw,420px)]"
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
                className="w-full max-w-[420px] border border-border bg-background p-8"
              >
                <p className="mb-2 font-display text-[32px] leading-none text-foreground">
                  Got it.
                </p>
                <p className="text-base leading-normal text-muted-foreground">
                  We&apos;ll call within one working day.
                </p>
                <button
                  type="button"
                  onClick={() => setStage("idle")}
                  className={`${primaryBtn} mt-6 min-h-11 justify-center px-[22px]`}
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
