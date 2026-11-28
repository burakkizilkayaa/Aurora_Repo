import type { ReactNode } from 'react'

export type CardProps = {
  title?: string
  /** Right-aligned content in the header row, e.g. a Badge. */
  action?: ReactNode
  /** Soft shadow used for floating panels; flat cards use a hairline border. */
  raised?: boolean
  className?: string
  children: ReactNode
}

export const Card = ({ title, action, raised = false, className = '', children }: CardProps) => (
  <div className={`rounded-card border border-line bg-white p-5 ${raised ? 'shadow-card' : ''} ${className}`}>
    {(title || action) && (
      <div className="mb-3 flex items-center justify-between gap-3">
        {title && <h3 className="text-lead">{title}</h3>}
        {action}
      </div>
    )}
    {children}
  </div>
)
