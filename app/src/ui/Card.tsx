import type { ReactNode } from 'react'

export type CardProps = {
  id?: string
  title?: string
  /** Right-aligned content in the header row, e.g. a Badge. */
  action?: ReactNode
  /** Soft shadow used for floating panels; flat cards use a hairline border. */
  raised?: boolean
  /** Tighter padding for cards that must fit several on one screen. */
  dense?: boolean
  className?: string
  children: ReactNode
}

export const Card = ({ id, title, action, raised = false, dense = false, className = '', children }: CardProps) => (
  <div id={id} className={`rounded-card border border-line bg-white ${dense ? 'p-4 md:px-5 md:py-4' : 'p-5 md:p-[30px]'} ${raised ? 'shadow-card' : ''} ${className}`}>
    {(title || action) && (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        {title && <h3 className="text-small">{title}</h3>}
        {action}
      </div>
    )}
    {children}
  </div>
)
