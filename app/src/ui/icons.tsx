export type IconProps = { className?: string }

const BASE = { 'aria-hidden': true, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export const CheckIcon = ({ className = 'size-3.5' }: IconProps) => (
  <svg {...BASE} className={className}>
    <path d="M3.5 8.5l3 3 6-7" />
  </svg>
)

export const InfoIcon = ({ className = 'size-4' }: IconProps) => (
  <svg {...BASE} strokeWidth={1.5} className={className}>
    <circle cx="8" cy="8" r="6.5" />
    <path d="M8 7.2v3.6" />
    <path d="M8 4.9v.1" />
  </svg>
)

export const ChevronIcon = ({ className = 'size-4' }: IconProps) => (
  <svg {...BASE} className={className}>
    <path d="M3.5 6l4.5 4.5L12.5 6" />
  </svg>
)
