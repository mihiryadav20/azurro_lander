import { useEffect, useState } from "react"
import { AnimatePresence, MotionConfig, motion } from "motion/react"
import { CheckIcon, CopyIcon } from "lucide-react"

import loaderAnimation from "@/assets/loader.webp"
import markVaro1 from "@/assets/mark-varo1.png"
import { Footer } from "@/components/footer"
import { ScrollProgress } from "@/components/ui/scroll-progress"
import { Navbar } from "@/components/azurro/Navbar"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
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

/** Sub-heads inside the install section, in the face the needs list uses. */
const installHead =
  "font-display text-[clamp(22px,2.6vw,30px)] leading-[1.05] text-foreground"
const listGap = "flex flex-col gap-2 marker:text-muted-foreground"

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
    title: "One network for both",
    desc: "The PC must sit on the same network as your CCTV recorder: the same Wi-Fi, or the same router the recorder plugs into. That network must also have internet, all day. A cable is best. Some centres keep CCTV on its own Wi-Fi with no internet. If yours does, the survey tells you exactly what to change. ",
    check: "Section 05",
  },
  {
    title: "A PC at the centre",
    desc: "Windows 10 or 11, on during opening hours. It can be one you already use. If it also runs your CCTV software, tell us and we'll check it can handle both.",
  },
]

const STEPS = [
  {
    title: "Site survey",
    body: "We map your centre: how many grounds, which camera sees what, which grounds you sell in combination, and how your network is laid out. Mostly a call, a floor plan and a screenshot of each camera's view.",
    out: "You get back: whether your cameras are sufficient, what to change on your network if anything, and whether your PC is up to it.",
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
    // C3: unbooked play is the only finding type shipped; "blocked slot got
    // played" is not, so it stays off the page until it is.
    body: "A flag means a ground was in use with no booking. Every flag shows what is behind it: which ground, which half-hour, how much of it the ground was in use, and the most people the camera saw at once.",
    out: "A flag isn't an accusation. It can be maintenance, a comped game or staff practice. Only your back office can clear a flag, and only with a written reason, which stays on record. Staff cannot clear flags.",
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

const INSTALL_COMMAND = "irm https://get.azurro.co.in | iex"

/** The one install command, read-only, with a button that copies it whole. */
function InstallCommand() {
  const { copy, copied } = useCopyToClipboard()

  return (
    <InputGroup className="mt-3 max-w-xs">
      <InputGroupInput
        aria-label="Install command"
        className="font-mono"
        readOnly
        type="text"
        value={INSTALL_COMMAND}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          aria-label={copied ? "Copied" : "Copy"}
          onClick={() => copy(INSTALL_COMMAND)}
          size="icon-xs"
        >
          {copied ? (
            <CheckIcon aria-hidden="true" />
          ) : (
            <CopyIcon aria-hidden="true" />
          )}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}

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
        {/* min-w-0 lets the column shrink to the screen; anything that cannot
            wrap (the install command) scrolls inside itself instead. */}
        <div className="min-w-0">{children}</div>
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
        <Navbar base="/" onCta={openQuiz} width="max-w-[1100px]" />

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
            No new hardware. Your cameras send us numbers, never video.
          </motion.p>
        </motion.section>

        <Section label="01 / What you need">
          <h2 className="mb-[clamp(28px,4vw,52px)] max-w-[18ch] text-[clamp(32px,5vw,62px)] leading-[0.95]">
            Four things, and you probably have all four.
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
                <dd className={`m-0 ${body}`}>
                  {item.desc}
                  {item.check ? (
                    <>
                      <a
                        href="#install"
                        className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
                      >
                        {item.check}
                      </a>{" "}
                      has a two-minute check.
                    </>
                  ) : null}
                </dd>
              </motion.div>
            ))}
          </motion.dl>
        </Section>

        {/* Weight here comes from size, and from the two failure cases being
            set as a hanging pair against a rule. No panel needed. */}
        <Section label="02 / The camera rule">
          <h2 className="mb-[clamp(28px,4vw,52px)] max-w-[14ch] text-[clamp(36px,6.5vw,84px)] leading-[0.9]">
            Every ground fully in frame. Nothing else counted.
          </h2>
          <motion.div
            className="flex flex-col gap-8"
            variants={stagger(0.09)}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            <motion.p variants={fadeUpTight} className={lede}>
              A camera that also takes in a walkway, a seating area or the edge
              of the next pitch is good security and a problem for us.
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
              The camera feed is read on a PC at your centre, on your own
              network. It counts people and sends a number.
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

        {/* Install-day instructions, read with us on a screen share. Sub-heads
            use the same display face as the "What you need" items; the one
            command is set apart so it can be selected and pasted whole. */}
        <Section label="05 / Installing the PC" id="install">
          <h2 className="mb-[clamp(28px,4vw,52px)] max-w-[18ch] text-[clamp(32px,5vw,62px)] leading-[0.95]">
            One command, one key, about an hour.
          </h2>
          <motion.div
            className="flex flex-col gap-[clamp(32px,4vw,48px)]"
            variants={stagger(0.09)}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            <motion.div variants={fadeUpTight} className="flex flex-col gap-3">
              <h3 className={installHead}>Before the day</h3>
              <ul className={`m-0 list-disc pl-5 ${body} ${listGap}`}>
                <li>
                  Windows 10 or 11, 64-bit, with an administrator login. Pro is
                  recommended, so the disk can be encrypted.
                </li>
                <li>
                  Four or more CPU cores: an Intel Core i5 or i7, 6th generation
                  or newer, or equivalent.
                </li>
                <li>8 GB RAM. 16 GB for more than 10 cameras.</li>
                <li>
                  More than 15 cameras: talk to us. That means two PCs, or one
                  larger one.
                </li>
                <li>
                  Free disk space: the installer is about 850 MB, and the
                  offline sample spool stores counts, not video, so it stays
                  small even offline.
                </li>
                <li>Quick Assist (built into Windows) or AnyDesk, so we can join you.</li>
                <li>The network check below passes.</li>
                <li>We confirm your PC during the survey.</li>
              </ul>
            </motion.div>

            <motion.div variants={fadeUpTight} className="flex flex-col gap-3">
              <h3 className={installHead}>The network check</h3>
              <p className={body}>
                The PC goes on the same network as your CCTV recorder, and that
                network needs internet. If a computer at your centre already
                shows your CCTV over the network, that is the network to use.
              </p>
              <p className={body}>Test it on the PC, on one connection:</p>
              <ol className={`m-0 list-decimal pl-5 ${body} ${listGap}`}>
                <li>
                  Open your recorder&apos;s address in a browser (your CCTV
                  installer knows it). Its login page should load.
                </li>
                <li>Open google.com. It should load too.</li>
              </ol>
              <p className={bodyStrong}>
                If only one of them works, your CCTV is on a separate network.
                Tell us before install day, and we will tell you what to change.
              </p>
            </motion.div>

            <motion.div variants={fadeUpTight} className="flex flex-col gap-3">
              <h3 className={installHead}>Your setup key</h3>
              <p className={body}>
                Once your centre is in the register, we create one key for each
                PC. The key ties the PC to your centre. Whoever holds it can
                send counts in your cameras&apos; name, so it never passes
                through the front desk: we paste it ourselves during the
                install, or hand it to the owner only. It is shown once. We can
                cancel it at any time, and a replacement PC gets a new key.
              </p>
            </motion.div>

            <motion.div variants={fadeUpTight} className="flex flex-col gap-3">
              <h3 className={installHead}>Running the installer</h3>
              <p className={body}>With us on the screen share:</p>
              <ol className={`m-0 list-decimal pl-5 ${body} ${listGap}`}>
                <li>
                  Open PowerShell as administrator: Start, type PowerShell,
                  right-click it, then Run as administrator.
                </li>
                <li>
                  Paste this exactly as written, including https://
                  <InstallCommand />
                </li>
                <li>
                  When it asks for the key, we paste it. Nothing shows on screen
                  as it goes in.
                </li>
              </ol>
              <p className={body}>
                Then it runs by itself. It downloads the installer (about 850
                MB), checks it has not been tampered with, installs into
                C:\varo, creates its own Windows account, locks its folder and
                starts. Do not click inside the PowerShell window while it runs,
                because that pauses it.
              </p>
            </motion.div>

            <motion.div variants={fadeUpTight} className="flex flex-col gap-3">
              <h3 className={installHead}>When it is done</h3>
              <p className={body}>
                The PC shows a final check. Until your cameras are connected,
                the service reads Paused. That is expected. We connect your
                cameras from our side, and the PC picks them up within a few
                minutes.
              </p>
              <p
                className={`${bodyStrong} border-l border-border pl-[clamp(20px,3vw,36px)]`}
              >
                Only run this command during a session with us. If anyone sends
                you a different address to run, do not run it. Ask us.
              </p>
            </motion.div>
          </motion.div>
        </Section>

        {TIMELINE_CONFIRMED ? (
          <Section label="06 / Timeline">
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
