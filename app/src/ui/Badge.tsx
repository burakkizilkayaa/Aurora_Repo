import type { ReactNode } from 'react'

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info'

export type BadgeProps = {
  tone?: BadgeTone
  children: ReactNode
}

const TONE_CLASS: Record<BadgeTone, string> = {
  neutral: 'bg-gray-200 text-ink',
  success: 'bg-[#d6f5ea] text-ink',
  warning: 'bg-brand-tint text-ink',
  danger: 'bg-[#fde3cc] text-ink',
  info: 'bg-teal text-white',
}

export const Badge = ({ tone = 'neutral', children }: BadgeProps) => (
  <span className={`inline-flex items-center whitespace-nowrap rounded-pill px-3 py-0.5 font-heading text-caption font-semibold ${TONE_CLASS[tone]}`}>
    {children}
  </span>
)
