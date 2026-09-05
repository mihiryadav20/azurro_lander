import { useEffect, useState } from "react"
import { AnimatePresence, MotionConfig, motion } from "motion/react"

import logo from "@/assets/azurro-logo.png"
import loaderAnimation from "@/assets/loader.webp"
import markVaro1 from "@/assets/mark-varo1.png"
import { Footer } from "@/components/footer"
import { QuizModal } from "@/components/azurro/QuizModal"
import {
  fadeUp,
  fadeUpTight,
  overlay,
  overlayContent,
  stagger,
  viewportEarly,
  viewportOnce,
} from "@/components/azurro/motion"

/**
 * The three week end-to-end timeline has never been run on a real site, so
 * the two places that state it are held back until one install confirms it.
 * Flip this to true once that has happened; nothing else needs to change.
 */
const TIMELINE_CONFIRMED = false

const LOADER_MS = 5000

const primaryBtn =
  "inline-flex items-center bg-primary text-primary-foreground text-sm font-semibold transition-opacity hover:opacity-85"
const outlineBtn =
  "inline-flex items-center border border-border text-foreground text-[13px] transition-colors hover:bg-secondary"
const sectionPad =
  "mx-auto max-w-[1200px] px-6 pt-[clamp(56px,9vw,96px)] scroll-mt-[77px]"
const tap = { scale: 0.985 }

const NEEDS = [
  {
    title: "Your existing CCTV",
    desc: "One camera per ground. Most centres already qualify, or qualify after a small adjustment we make during setup.",
  },
  {
    title: "Your NVR or DVR",
    desc: "Any standard commercial system works.",
  },
  {
    title: "One mini PC per centre",
    desc: "Around ₹25,000 to ₹35,000. You buy it, you own it. We tell you exactly which one.",
  },
]

const STEPS = [
  {
    title: "Site survey",
    body: "We map your centre. How many grounds, which camera sees what, which grounds you sell in combination. Mostly a call and a floor plan.",
    out: "You get back: whether your cameras are sufficient, and the exact mini PC to buy.",
  },
  {
    title: "Your register goes live",
    body: "Centres, grounds, staff logins, pricing. Existing bookings imported if you have them.",
    out: "Your team starts booking on day three. This works on its own, before any camera setup.",
  },
  {
    title: "Cameras aligned and connected",
    body: "On site. Every camera checked against its ground, adjusted, mapped, recorded.",
  },
  {
    title: "Software installed",
    body: "One installer on the mini PC. Runs as a background service, starts with the machine, restarts itself if it stops.",
  },
  {
    title: "Baseline period",
    body: "Seven to fourteen days of watching and learning your site. Lighting, angles, how your grounds actually get used.",
    out: "Nothing is flagged during this time. We would rather be silent than wrong.",
  },
  {
    title: "You check our work",
    body: "We sit with you and compare what the cameras recorded against what your register says. Ground by ground, slot by slot.",
    out: "You see where we agree and where we do not, and why. We do not go live until you have seen the evidence yourself.",
  },
  {
    title: "Flags go live",
    body: "Every flag carries what is behind it. Which ground, which slot, what the camera recorded.",
  },
]

const NEVER = [
  {
    title: "No AI decides anything.",
    desc: "Whether a slot gets flagged is fixed logic you can audit. The only place we use a language model is turning numbers we already calculated into plain English.",
  },
  {
    title: "We never report a no show.",
    desc: "If your register says booked and the camera saw nothing, we stay quiet. Cameras miss things. We will not turn our own detection failure into an accusation against your staff.",
  },
  {
    title: "We never flag on a guess.",
    desc: "Every flag comes with its evidence attached, and you can inspect it.",
  },
  {
    title: "We do not sell you hardware.",
    desc: "You buy the mini PC yourself and you own it. We have no margin on it.",
  },
]

const TIMELINE = [
  ["Day 1", "site survey"],
  ["Day 3", "register live"],
  ["Day 7", "cameras and software in"],
  ["Day 7 to 21", "baseline"],
  ["Day 21", "you review the evidence"],
  ["Day 23", "flags live"],
]

/** Repeated row shape: mono bullet, title, body in the second column. */
function ItemRows({ items }: { items: { title: string; desc: string }[] }) {
  return (
    <motion.div
      className="bg-card shadow-[inset_0_0_0_1px_var(--border)]"
      variants={stagger(0.09)}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
    >
      {items.map((item, i) => (
        <motion.div
          key={item.title}
          variants={fadeUpTight}
          className={`grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-x-6 gap-y-2 px-6 py-5 ${
            i < items.length - 1 ? "border-b border-border" : ""
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="block h-1.5 w-1.5 shrink-0 bg-foreground" />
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
  )
}

export function HowItWorks() {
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

  return (
    <MotionConfig reducedMotion="user">
      <div className="overflow-x-clip">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="relative mx-auto h-full max-w-[1200px]">
            <div className="absolute inset-y-0 left-0 w-px bg-border opacity-40" />
            <div className="absolute inset-y-0 right-0 w-px bg-border opacity-40" />
          </div>
        </div>

        {/* Header. Deliberately simpler than the landing page's: no section
            links, because on this page they would all point back to another
            document and the row is already carrying a return link. */}
        <div className="sticky top-0 z-30 border-b border-border bg-background">
          <div className="mx-auto flex max-w-[1200px] items-center gap-x-2 px-6 py-3">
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
            <motion.a
              href="#survey"
              onClick={openQuiz}
              whileTap={tap}
              className={`${outlineBtn} min-h-10 px-3 font-medium whitespace-nowrap`}
            >
              Book a survey call
            </motion.a>
          </div>
        </div>

        {/* Hero */}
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
            <img
              src={markVaro1}
              alt=""
              width={16}
              height={16}
              className="block size-4 object-contain"
            />
            VAR-o1 setup
          </motion.div>
          <motion.h1
            variants={fadeUp}
            className="mb-6 max-w-[20ch] text-[clamp(40px,7vw,88px)] leading-[0.92]"
          >
            {TIMELINE_CONFIRMED ? (
              <>
                Live in three weeks.{" "}
                <span className="block">
                  Using the cameras you already have.
                </span>
              </>
            ) : (
              "Using the cameras you already have."
            )}
          </motion.h1>
          <motion.p
            variants={fadeUp}
            className="max-w-[52ch] text-[clamp(17px,2vw,20px)] leading-[1.4] text-muted-foreground"
          >
            No new hardware beyond a single mini PC. No video ever leaves your
            premises.
          </motion.p>
        </motion.section>

        {/* 01 / WHAT YOU NEED */}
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
              01 / WHAT YOU NEED
            </motion.div>
            <motion.h2
              variants={fadeUp}
              className="mb-10 max-w-[20ch] text-[clamp(34px,5vw,64px)] leading-none"
            >
              Three things, and you probably have two of them.
            </motion.h2>
          </motion.div>
          <ItemRows items={NEEDS} />
        </section>

        {/* 02 / THE CAMERA RULE. One of the two blocks that carry the most
            weight on this page, so it gets the filled card treatment the
            landing page reserves for its closing block. */}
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
              02 / THE CAMERA RULE
            </motion.div>
            <motion.div
              variants={fadeUp}
              className="bg-card px-[clamp(24px,4vw,48px)] py-[clamp(32px,5vw,64px)] shadow-[inset_0_0_0_1px_var(--border)]"
            >
              <h2 className="mb-8 max-w-[16ch] text-[clamp(34px,5vw,64px)] leading-none">
                One camera. One whole ground. Nothing else in frame.
              </h2>
              <div className="flex flex-col gap-4">
                <p className="max-w-[62ch] text-base leading-[1.6] text-muted-foreground">
                  Security cameras are aimed to cover as much as possible. One
                  camera watching two pitches and a walkway is good security and
                  useless to us.
                </p>
                <p className="max-w-[62ch] text-base leading-[1.6] text-muted-foreground">
                  If the frame misses part of the pitch, we miss games that
                  happened.
                </p>
                <p className="max-w-[62ch] text-base leading-[1.6] text-foreground">
                  If the frame spills onto the next pitch or a walkway, we count
                  people who are not playing. That is the serious one, because
                  an empty ground could read as busy, and that means accusing
                  someone who did nothing wrong.
                </p>
                <p className="max-w-[62ch] text-base leading-[1.6] text-muted-foreground">
                  So we check every camera against the ground it is meant to
                  watch, adjust it until the frame holds the full surface and
                  nothing beyond it, and record what we set. If a fixed camera
                  cannot do both, we say so instead of proceeding.
                </p>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* 03 / PRIVACY. The other high-weight block. */}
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
              03 / PRIVACY
            </motion.div>
            <motion.div
              variants={fadeUp}
              className="bg-card px-[clamp(24px,4vw,48px)] py-[clamp(32px,5vw,64px)] shadow-[inset_0_0_0_1px_var(--border)]"
            >
              <h2 className="mb-8 max-w-[16ch] text-[clamp(34px,5vw,64px)] leading-none">
                No video leaves your premises. Ever.
              </h2>
              <p className="mb-4 max-w-[62ch] text-base leading-[1.6] text-foreground">
                The camera feed is read on your own mini PC, on your own
                network. It counts people and sends a number.
              </p>
              <p className="max-w-[62ch] text-base leading-[1.6] text-muted-foreground">
                No footage is uploaded. No footage is stored in the cloud. No
                footage is kept by us. If someone hacked our servers tomorrow
                they would find integers.
              </p>
            </motion.div>
          </motion.div>
        </section>

        {/* 04 / THE STEPS */}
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
              04 / THE STEPS
            </motion.div>
          </motion.div>
          <motion.div
            className="bg-card shadow-[inset_0_0_0_1px_var(--border)]"
            variants={stagger(0.07)}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            {STEPS.map((step, i) => (
              <motion.div
                key={step.title}
                variants={fadeUpTight}
                className={`grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-x-[clamp(24px,4vw,56px)] gap-y-3 px-6 py-6 ${
                  i < STEPS.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs text-muted-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-[clamp(22px,2.6vw,28px)] leading-[1.1]">
                    {step.title}
                  </h3>
                </div>
                <div className="flex flex-col gap-2">
                  <p className="text-[15px] leading-[1.6] text-muted-foreground">
                    {step.body}
                  </p>
                  {step.out ? (
                    <p className="text-[15px] leading-[1.6] text-foreground">
                      {step.out}
                    </p>
                  ) : null}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* 05 / WHAT WE DO NOT DO */}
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
              05 / WHAT WE DO NOT DO
            </motion.div>
          </motion.div>
          <ItemRows items={NEVER} />
        </section>

        {/* Timeline strip. Held back with the three week claim above. */}
        {TIMELINE_CONFIRMED ? (
          <section className={sectionPad}>
            <motion.div
              variants={stagger(0.07)}
              initial="hidden"
              whileInView="visible"
              viewport={viewportEarly}
              className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,160px),1fr))] gap-2"
            >
              {TIMELINE.map(([day, what]) => (
                <motion.div
                  key={day}
                  variants={fadeUpTight}
                  className="bg-card p-5 shadow-[inset_0_0_0_1px_var(--border)]"
                >
                  <div className="mb-2 font-mono text-xs text-muted-foreground">
                    {day}
                  </div>
                  <div className="text-[15px] text-foreground">{what}</div>
                </motion.div>
              ))}
            </motion.div>
          </section>
        ) : null}

        {/* CTA */}
        <section id="survey" className={sectionPad}>
          <motion.div
            className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] items-start gap-[clamp(32px,5vw,64px)] bg-card px-[clamp(24px,4vw,48px)] py-[clamp(32px,5vw,64px)] shadow-[inset_0_0_0_1px_var(--border)]"
            variants={stagger(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            <motion.div variants={fadeUp}>
              <h2 className="mb-5 max-w-[14ch] text-[clamp(36px,5.4vw,72px)] leading-none">
                See whether your cameras qualify.
              </h2>
              <p className="max-w-[46ch] text-[clamp(17px,2vw,20px)] leading-[1.4] text-muted-foreground">
                Book a survey call. We will tell you what your site needs before
                you commit to anything.
              </p>
            </motion.div>
            <motion.div
              variants={fadeUp}
              className="flex w-full flex-col items-start gap-3"
            >
              <motion.a
                href="mailto:hello@azurro.in?subject=Survey%20call"
                onClick={openQuiz}
                whileTap={tap}
                className={`${primaryBtn} min-h-12 w-full max-w-[360px] justify-center px-[18px]`}
              >
                Book a survey call
              </motion.a>
              <a
                href="mailto:hello@azurro.in"
                className="inline-flex min-h-11 items-center font-mono text-[13px] text-muted-foreground transition-colors hover:text-foreground"
              >
                hello@azurro.in
              </a>
            </motion.div>
          </motion.div>
        </section>

        <Footer base="/" />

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
                className="w-full max-w-[420px] bg-card p-8 shadow-[inset_0_0_0_1px_var(--border)]"
              >
                <p className="mb-2 text-[32px] leading-none">Got it.</p>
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
