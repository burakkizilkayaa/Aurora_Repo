import type { ReactNode } from 'react'

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info'

export type BadgeProps = {
  tone?: BadgeTone
  /** Optional leading icon, e.g. a check mark for "Ready". */
  icon?: ReactNode
  children: ReactNode
}

const TONE_CLASS: Record<BadgeTone, string> = {
  neutral: 'bg-gray-200 text-ink',
  success: 'bg-[#d6f5ea] text-[#0b5d44]',
  warning: 'bg-brand-tint text-ink',
  danger: 'bg-[#fde3cc] text-ink',
  info: 'bg-teal text-white',
}

export const Badge = ({ tone = 'neutral', icon, children }: BadgeProps) => (
  <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-pill px-2.5 py-[3px] font-heading text-note font-semibold ${TONE_CLASS[tone]}`}>
    {icon}
    {children}
  </span>
)
