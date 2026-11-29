import type { ReactNode } from 'react'
import { Container } from './Container'

export type SiteHeaderProps = {
  title: string
  /** One line under the title. */
  subtitle?: string
  /** Placed in the middle of the bar on wide screens, e.g. a small P1 | P2 toggle. */
  center?: ReactNode
  /** Placed on the right of the bar. */
  nav: ReactNode
}

export const SiteHeader = ({ title, subtitle, center, nav }: SiteHeaderProps) => (
  <header className="sticky top-0 z-50">
    <div className="border-b border-[rgba(44,44,44,0.2)] bg-brand">
      <Container className="flex flex-wrap items-end justify-between gap-x-6 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div className="min-w-0 flex-1 basis-[280px] py-3 sm:flex-none">
          <h1 className="text-small">{title}</h1>
          {subtitle && <p className="mt-0.5 text-caption leading-snug text-ink-muted">{subtitle}</p>}
        </div>
        <div className="py-2 sm:justify-self-center">{center}</div>
        <div className="max-w-full py-2 sm:justify-self-end">{nav}</div>
      </Container>
    </div>
  </header>
)
