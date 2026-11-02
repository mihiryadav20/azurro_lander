import { useEffect, useLayoutEffect, useRef, useState } from "react"
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type MotionProps,
} from "motion/react"

import { cn } from "@/lib/utils"

const WIDTH_TRANSITION = { duration: 0.4, ease: "easeInOut" as const }

interface WordRotateProps {
  words: string[]
  duration?: number
  motionProps?: MotionProps
  className?: string
}

export function WordRotate({
  words,
  duration = 2800,
  motionProps = {
    initial: { opacity: 0, y: "-100%" },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: "100%" },
    transition: WIDTH_TRANSITION,
  },
  className,
}: WordRotateProps) {
  const [index, setIndex] = useState(0)
  const reduceMotion = useReducedMotion()
  // The server render and the client's first render must be the same tree,
  // and the heading's text must be one word. The rest of the cycle is added
  // after mount; letters are drawn with ::before (see .word-rotate-glyph) so
  // those copies never become extra text nodes beside the visually hidden word.
  const [cycle, setCycle] = useState(() => words.slice(0, 1))

  useEffect(() => {
    setCycle(words)
  }, [words])

  // Measured in px per word, rather than one fixed max-width: font metrics
  // for a caps display face don't map cleanly to character-count units, and
  // sizing to each word's own width (instead of the longest) keeps the gap
  // before the trailing text a normal single word-space on every word. This
  // self-corrects at every breakpoint since clamp()'d font-size changes the
  // measured widths too.
  const measureRef = useRef<HTMLSpanElement>(null)
  const [widths, setWidths] = useState<number[]>([])

  useLayoutEffect(() => {
    const measure = () => {
      const el = measureRef.current
      if (!el) return
      setWidths(
        Array.from(el.children).map(
          (child) => (child as HTMLElement).getBoundingClientRect().width
        )
      )
    }
    measure()
    window.addEventListener("resize", measure)
    return () => window.removeEventListener("resize", measure)
  }, [cycle, className])

  useEffect(() => {
    // Reduced motion, or still on the first-paint word: hold, don't advance.
    if (reduceMotion || cycle.length < 2) return
    const interval = setInterval(() => {
      setIndex((prevIndex) => (prevIndex + 1) % cycle.length)
    }, duration)

    return () => clearInterval(interval)
  }, [cycle, duration, reduceMotion])

  const word = cycle[Math.min(index, cycle.length - 1)] ?? ""
  const currentWidth = widths[Math.min(index, widths.length - 1)]

  return (
    <span className="relative inline-block align-bottom">
      <span className="visually-hidden">{word}</span>
      <span aria-hidden="true" className="relative inline-block align-bottom">
        {/* Off-screen, same classes as the visible word so widths match
            exactly. Not display:none — that would report 0 width. */}
        <span
          ref={measureRef}
          className="pointer-events-none invisible absolute top-0 left-0 flex whitespace-nowrap"
        >
          {cycle.map((item) => (
            <span
              key={item}
              data-word={item}
              className={cn("word-rotate-glyph inline-block", className)}
            />
          ))}
        </span>

        {reduceMotion ? (
          <span
            data-word={cycle[0]}
            className={cn("word-rotate-glyph inline-block", className)}
          />
        ) : (
          <motion.span
            className="inline-block overflow-hidden align-bottom"
            initial={false}
            animate={{ width: currentWidth }}
            transition={WIDTH_TRANSITION}
          >
            <AnimatePresence mode="wait">
              <motion.span
                key={word}
                data-word={word}
                className={cn("word-rotate-glyph inline-block", className)}
                {...motionProps}
              />
            </AnimatePresence>
          </motion.span>
        )}
      </span>
    </span>
  )
}
