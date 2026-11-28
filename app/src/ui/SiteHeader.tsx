import type { ReactNode } from 'react'
import { Container } from './Container'

export type SiteHeaderProps = {
  /** Text inside the thin yellow band above the main bar. */
  band: string
  title: string
  /** Navigation (tabs) placed on the right of the bar. */
  nav: ReactNode
}

export const SiteHeader = ({ band, title, nav }: SiteHeaderProps) => (
  <header className="sticky top-0 z-50">
    <div className="bg-brand py-1.5 text-caption font-semibold text-black">
      <Container>{band}</Container>
    </div>
    <div className="border-b border-[rgba(44,44,44,0.2)] bg-white">
      <Container className="flex flex-wrap items-end justify-between gap-x-6">
        <p className="py-3 font-heading text-lead font-semibold">{title}</p>
        {nav}
      </Container>
    </div>
  </header>
)
