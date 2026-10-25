import { useEffect, useState } from "react"
import { AnimatePresence, MotionConfig, motion } from "motion/react"

import logo from "@/assets/azurro-logo.png"
import loaderAnimation from "@/assets/loader.webp"
import markVaro1 from "@/assets/mark-varo1.png"
import { Footer } from "@/components/footer"
import { ScrollProgress } from "@/components/ui/scroll-progress"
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
const tap = { scale: 0.985 }

/**
 * Set as a document rather than assembled out of cards. Same faces, same
 * palette, same square corners as the landing page; what changes is that
 * separation comes from a hairline rule instead of a filled panel, and
 * hierarchy comes from the type scale instead of from a box.
 *
 * Every section is one row: a left index rail carrying the mono label, and a
 * measured column of text beside it. Below `lg` the rail stacks above.
 */
const shell = "mx-auto w-full max-w-[1100px] px-6"
const sectionRow =
  "grid gap-x-[clamp(24px,5vw,72px)] gap-y-6 lg:grid-cols-[minmax(0,150px)_minmax(0,1fr)]"
const railLabel =
  "font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase lg:sticky lg:top-[92px] lg:self-start"
/** Reading measure. Body never runs wider than this; headings may. */
const measure = "max-w-[62ch]"
const body = `${measure} text-[17px] leading-[1.65] text-muted-foreground`
const bodyStrong = `${measure} text-[17px] leading-[1.65] text-foreground`
const lede = `${measure} text-[clamp(19px,2.1vw,25px)] leading-[1.4] text-foreground`

// "We never ask for your admin password." belongs after the view-only login
// line once every centre is actually on a view-only NVR login.
const NEEDS = [
  {
    title: "Your existing CCTV",
    desc: "Every ground fully in view of a camera. Most centres already qualify. Some need a camera re-aimed by their installer, and we tell you exactly which.",
  },
  {
    title: "Your NVR or DVR",
    desc: "Any recorder that offers RTSP, which almost every commercial system does. You give us a view-only login.",
  },
  {
    title: "A network that reaches both",
    desc: "The PC must reach your recorder and the internet at the same time, all day. A cable to the same router as your recorder is best. Some centres keep CCTV on its own network with no internet. If yours does, the survey tells you exactly what to change.",
  },
  {
    title: "One mini PC per centre",
    desc: "You buy it, you own it. We tell you exactly which one. Keep it for this job alone, and on during opening hours.",
  },
]

const STEPS = [
  {
    title: "Site survey",
    body: "We map your centre: how many grounds, which camera sees what, which grounds you sell in combination, and how your network is laid out. Mostly a call, a floor plan and a screenshot of each camera's view.",
    out: "You get back: whether your cameras are sufficient, what to change on your network if anything, and the exact mini PC to buy.",
  },
  {
    title: "Your register goes live",
    body: "Centres, grounds, staff logins, pricing. Existing bookings imported if you have them.",
    out: "Your team starts booking on day three. This works on its own, before any camera setup. From here, every booking goes into the register, because the register is what the cameras are checked against.",
  },
  {
    title: "Software installed",
    body: "Remotely, in about an hour, with someone from your team at the PC. One installer. It runs as a background service under its own Windows account, in a locked folder, starts with the machine, and restarts itself if it stops. If your internet drops, it keeps counting and sends the numbers when the line is back.",
  },
  {
    title: "Cameras connected and mapped",
    body: "Each camera is connected through your view-only login and checked against its ground. Its ground outline is drawn and recorded.",
  },
  // "Nothing is flagged during this time. We would rather be silent than
  // wrong." returns as this step's `out` once flags are actually held back
  // until the baseline ends; nothing in the product does that yet.
  {
    title: "Baseline period",
    body: "Seven to fourteen days of checking our counts against reality: lighting, angles, how your grounds actually get used.",
  },
  {
    title: "You check our work",
    body: "We sit with you and compare what the cameras counted against what your register says. Ground by ground, slot by slot.",
    out: "You see where we agree, where we do not, and why. We do not go live until you have seen the evidence yourself.",
  },
  {
    title: "Flags go live",
    body: "A flag means a ground was in use with no booking, or a blocked slot got played. Every flag shows what is behind it: which ground, which half-hour, how much of it the ground was in use, and the most people the camera saw at once.",
    out: "Not every flag is theft: maintenance, a comped game, staff practice. Only your back office can clear a flag, and only with a written reason, which stays on record. Staff cannot clear flags.",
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

/** A rule, the index rail, and the measured column. */
function Section({
  label,
  id,
  children,
}: {
  label: string
  id?: string
  children: React.ReactNode
}) {
  return (
    <section
      id={id}
      className={`${shell} scroll-mt-[92px] pt-[clamp(64px,10vw,132px)]`}
    >
      <motion.div
        className={`${sectionRow} border-t border-border pt-[clamp(28px,4vw,48px)]`}
        variants={stagger()}
        initial="hidden"
        whileInView="visible"
        viewport={viewportEarly}
      >
        <motion.div variants={fadeUpTight} className={railLabel}>
          {label}
        </motion.div>
        <div>{children}</div>
      </motion.div>
    </section>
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
        {/* Reading position, above the sticky header and below the quiz
            overlay. Same treatment as the other two pages. */}
        <ScrollProgress className="bg-[#1E90FF] bg-none" />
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
                  className="absolute -top-[17px] -left-[21px] h-[62px] w-[62px] max-w-none"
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

        {/* Masthead. No pill and no panel: a mono running head, the title at
            the largest size anywhere on the site, one measured lede. */}
        <motion.section
          className={`${shell} pt-[clamp(56px,10vw,120px)]`}
          variants={stagger(0.08, 0.15)}
          initial="hidden"
          animate="visible"
        >
          <motion.div
            variants={fadeUpTight}
            className="mb-[clamp(24px,4vw,40px)] flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase"
          >
            <img
              src={markVaro1}
              alt=""
              width={14}
              height={14}
              className="block size-3.5 object-contain"
            />
            VAR-o1 setup
          </motion.div>
          <motion.h1
            variants={fadeUp}
            className="mb-[clamp(24px,4vw,44px)] max-w-[15ch] text-[clamp(46px,10vw,120px)] leading-[0.86]"
          >
            {TIMELINE_CONFIRMED ? (
              <>
                Live in three weeks.{" "}
                <span className="block text-muted-foreground">
                  Using the cameras you already have.
                </span>
              </>
            ) : (
              "Using the cameras you already have."
            )}
          </motion.h1>
          <motion.p variants={fadeUp} className={lede}>
            No new hardware beyond a single mini PC. Your cameras send us
            numbers, never video.
          </motion.p>
        </motion.section>

        <Section label="01 / What you need">
          <h2 className="mb-[clamp(28px,4vw,52px)] max-w-[18ch] text-[clamp(32px,5vw,62px)] leading-[0.95]">
            Four things, and you probably have three of them.
          </h2>
          <motion.dl
            className="m-0 flex flex-col"
            variants={stagger(0.09)}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            {NEEDS.map((item, i) => (
              <motion.div
                key={item.title}
                variants={fadeUpTight}
                className={`py-6 ${i > 0 ? "border-t border-border" : ""}`}
              >
                <dt className="mb-2 font-display text-[clamp(22px,2.6vw,30px)] leading-[1.05] text-foreground">
                  {item.title}
                </dt>
                <dd className={`m-0 ${body}`}>{item.desc}</dd>
              </motion.div>
            ))}
          </motion.dl>
        </Section>

        {/* Weight here comes from size, and from the two failure cases being
            set as a hanging pair against a rule. No panel needed. */}
        <Section label="02 / The camera rule">
          <h2 className="mb-[clamp(28px,4vw,52px)] max-w-[14ch] text-[clamp(36px,6.5vw,84px)] leading-[0.9]">
            One whole ground in frame. Nothing else counted.
          </h2>
          <motion.div
            className="flex flex-col gap-8"
            variants={stagger(0.09)}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            <motion.p variants={fadeUpTight} className={lede}>
              Security cameras are aimed to cover as much as possible. One
              camera watching two pitches and a walkway is good security and a
              problem for us.
            </motion.p>
            <motion.div
              variants={fadeUpTight}
              className="flex flex-col gap-6 border-l border-border pl-[clamp(20px,3vw,36px)]"
            >
              <p className={body}>
                If the frame misses part of the pitch, we miss games that
                happened.
              </p>
              <p className={bodyStrong}>
                If we count the next pitch or the walkway, we count people who
                are not playing. That is the serious one, because an empty
                ground could read as busy, and that means accusing someone who
                did nothing wrong.
              </p>
            </motion.div>
            <motion.p variants={fadeUpTight} className={body}>
              So we check every camera against the ground it is meant to watch.
              The whole playing surface must be in frame. Everything else in the
              frame is masked out and never counted, and we record the outline
              we set for every ground. If a camera cannot see the whole ground,
              your installer re-aims it, or we say so instead of proceeding.
            </motion.p>
          </motion.div>
        </Section>

        {/* The three "No video" sentences are the supplied words in the
            supplied order, set as a stack so the repetition reads as the
            argument it already is. */}
        <Section label="03 / Privacy">
          <h2 className="mb-[clamp(28px,4vw,52px)] max-w-[13ch] text-[clamp(36px,6.5vw,84px)] leading-[0.9]">
            We get numbers. Never video.
          </h2>
          <motion.div
            className="flex flex-col gap-8"
            variants={stagger(0.09)}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            <motion.p variants={fadeUpTight} className={lede}>
              The camera feed is read on your own mini PC, on your own network.
              It counts people and sends a number.
            </motion.p>
            <motion.div variants={fadeUpTight} className="flex flex-col">
              {[
                "No video is uploaded.",
                "No video is stored in the cloud.",
                "No video is kept by us.",
              ].map((line) => (
                <p
                  key={line}
                  className="font-display text-[clamp(24px,3.4vw,42px)] leading-[1.15] text-foreground"
                >
                  {line}
                </p>
              ))}
            </motion.div>
            {/* "We delete those stills once setup is done." follows the first
                paragraph once deleting them after setup is routine. */}
            <motion.p variants={fadeUpTight} className={body}>
              Setup is the only time we see your cameras. We look at each view
              with your team over a screen share, and keep one still per camera
              to mark the edges of its ground.
            </motion.p>
            <motion.p variants={fadeUpTight} className={body}>
              The PC holds one key, tied to your centre. It can send counts and
              read your own camera settings. It cannot see your bookings or any
              other centre, and it holds no password to our database.
            </motion.p>
            <motion.p variants={fadeUpTight} className={bodyStrong}>
              If someone hacked our servers tomorrow, they would find counts.
              Never pictures.
            </motion.p>
          </motion.div>
        </Section>

        {/* Hanging numerals in the display face do the indexing, so the list
            is scannable without a box around each row. */}
        <Section label="04 / The steps">
          <motion.ol
            className="m-0 flex list-none flex-col p-0"
            variants={stagger(0.07)}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            {STEPS.map((step, i) => (
              <motion.li
                key={step.title}
                variants={fadeUpTight}
                className={`grid grid-cols-[minmax(0,42px)_minmax(0,1fr)] gap-x-[clamp(16px,2.5vw,32px)] py-[clamp(22px,3vw,34px)] sm:grid-cols-[minmax(0,72px)_minmax(0,1fr)] ${
                  i > 0 ? "border-t border-border" : ""
                }`}
              >
                <span
                  aria-hidden="true"
                  className="font-display text-[clamp(28px,4vw,52px)] leading-[0.85] text-muted-foreground tabular-nums opacity-45"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="mb-3 text-[clamp(24px,3.2vw,38px)] leading-[1]">
                    {step.title}
                  </h3>
                  <p className={body}>{step.body}</p>
                  {step.out ? (
                    <p className={`mt-3 ${bodyStrong}`}>{step.out}</p>
                  ) : null}
                </div>
              </motion.li>
            ))}
          </motion.ol>
        </Section>

        {TIMELINE_CONFIRMED ? (
          <Section label="05 / Timeline">
            <motion.dl
              className="m-0 flex flex-col"
              variants={stagger(0.07)}
              initial="hidden"
              whileInView="visible"
              viewport={viewportEarly}
            >
              {TIMELINE.map(([day, what], i) => (
                <motion.div
                  key={day}
                  variants={fadeUpTight}
                  className={`flex flex-wrap items-baseline gap-x-6 gap-y-1 py-4 ${
                    i > 0 ? "border-t border-border" : ""
                  }`}
                >
                  <dt className="w-[10ch] shrink-0 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
                    {day}
                  </dt>
                  <dd className="m-0 font-display text-[clamp(20px,2.4vw,28px)] leading-[1.1] text-foreground">
                    {what}
                  </dd>
                </motion.div>
              ))}
            </motion.dl>
          </Section>
        ) : null}

        <Section label="Next" id="survey">
          <h2 className="mb-[clamp(20px,3vw,32px)] max-w-[13ch] text-[clamp(36px,6.5vw,84px)] leading-[0.9]">
            See whether your cameras qualify.
          </h2>
          <p className={`mb-10 ${lede}`}>
            Book a survey call. We will tell you what your site needs before you
            commit to anything.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <motion.a
              href="mailto:hello@azurro.co.in?subject=Survey%20call"
              onClick={openQuiz}
              whileTap={tap}
              className={`${primaryBtn} min-h-12 px-[22px]`}
            >
              Book a survey call
            </motion.a>
            <a
              href="mailto:hello@azurro.co.in"
              className="inline-flex min-h-11 items-center font-mono text-[13px] text-muted-foreground transition-colors hover:text-foreground"
            >
              hello@azurro.co.in
            </a>
          </div>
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
