import type { ReactNode } from "react"
import { MotionConfig } from "motion/react"

import { Navbar } from "@/components/azurro/Navbar"
import { Footer } from "@/components/footer"
import { ScrollProgress } from "@/components/ui/scroll-progress"

const shell = "mx-auto w-full max-w-[1100px] px-6"
const sectionRow =
  "grid gap-x-[clamp(24px,5vw,72px)] gap-y-6 lg:grid-cols-[minmax(0,150px)_minmax(0,1fr)]"
const railLabel =
  "font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase lg:sticky lg:top-[92px] lg:self-start"
const measure = "max-w-[62ch]"
const body = `${measure} text-[17px] leading-[1.65] text-muted-foreground`

export const LEGAL_UPDATED = "2 November 2026"

export function LegalEmail() {
  return (
    <a
      href="mailto:hello@azurro.co.in"
      className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
    >
      hello@azurro.co.in
    </a>
  )
}

export function LegalSection({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <section className={`${shell} pt-[clamp(40px,6vw,72px)]`}>
      <div
        className={`${sectionRow} border-t border-border pt-[clamp(28px,4vw,48px)]`}
      >
        <h2 className={railLabel}>{label}</h2>
        <div className={`${body} flex flex-col gap-4`}>{children}</div>
      </div>
    </section>
  )
}

export function LegalPage({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="overflow-x-clip">
        <ScrollProgress className="bg-[#1E90FF] bg-none" />
        <Navbar base="/" width="max-w-[1100px]" />

        <section className={`${shell} pt-[clamp(56px,10vw,120px)]`}>
          <h1 className="mb-5 max-w-[8ch] text-[clamp(56px,10vw,120px)] leading-[0.86]">
            {title}
          </h1>
          <p className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
            Last updated: {LEGAL_UPDATED}
          </p>
        </section>

        {children}

        <div className="pt-[clamp(48px,8vw,96px)]">
          <Footer base="/" />
        </div>
      </div>
    </MotionConfig>
  )
}

export function LegalProse({ children }: { children: ReactNode }) {
  return (
    <div className={`${shell} pt-[clamp(40px,6vw,72px)]`}>
      <div
        className={`${body} flex flex-col gap-6 border-t border-border pt-[clamp(28px,4vw,48px)]`}
      >
        {children}
      </div>
    </div>
  )
}
