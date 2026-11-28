import type { ReactNode } from 'react'

export type SectionProps = {
  /** Small uppercase label above the title, e.g. "Part 1". */
  eyebrow?: string
  title?: string
  intro?: string
  /** Vertical padding from the site's 20/40/60/100px spacing scale. */
  space?: 'sm' | 'md' | 'lg'
  children: ReactNode
}

const SPACE_CLASS = {
  sm: 'py-5',
  md: 'py-10',
  lg: 'py-[60px]',
} as const

export const Section = ({ eyebrow, title, intro, space = 'md', children }: SectionProps) => (
  <section className={SPACE_CLASS[space]}>
    {(eyebrow || title || intro) && (
      <header className="mb-6 max-w-3xl">
        {eyebrow && <p className="pb-2.5 font-heading text-caption font-semibold uppercase tracking-wide text-gray-600">{eyebrow}</p>}
        {title && <h2 className="text-h2">{title}</h2>}
        {intro && <p className="mt-2 text-small text-gray-600">{intro}</p>}
      </header>
    )}
    {children}
  </section>
)
