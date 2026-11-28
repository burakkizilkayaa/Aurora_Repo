import type { ReactNode } from 'react'
import { Container } from './Container'

export type SiteHeaderProps = {
  title: string
  /** One line under the title. */
  subtitle?: string
  /** Navigation (tabs) placed on the right of the bar. */
  nav: ReactNode
}

export const SiteHeader = ({ title, subtitle, nav }: SiteHeaderProps) => (
  <header className="sticky top-0 z-50">
    <div className="border-b border-[rgba(44,44,44,0.2)] bg-brand">
      <Container className="flex flex-wrap items-end justify-between gap-x-6">
        <div className="py-3">
          <h1 className="text-small">{title}</h1>
          {subtitle && <p className="mt-0.5 text-caption leading-snug text-ink-muted">{subtitle}</p>}
        </div>
        {nav}
      </Container>
    </div>
  </header>
)
