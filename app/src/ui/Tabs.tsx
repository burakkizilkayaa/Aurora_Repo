import type { KeyboardEvent } from 'react'

export type TabItem = {
  id: string
  label: string
  /** Shown instead of the label in the compact toggle; the full label stays as its name for assistive technology. */
  short?: string
}

export type TabsProps = {
  items: TabItem[]
  value: string
  onChange: (id: string) => void
  /** Prefix used to link each tab to its panel via aria-controls. */
  idPrefix: string
  label: string
  /** A small segmented toggle (e.g. P1 | P2) instead of full-width tabs. */
  compact?: boolean
}

export const tabId = (prefix: string, id: string) => `${prefix}-tab-${id}`
export const panelId = (prefix: string, id: string) => `${prefix}-panel-${id}`

export const Tabs = ({ items, value, onChange, idPrefix, label, compact = false }: TabsProps) => {
  const move = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (step === 0) return
    event.preventDefault()
    const next = items[(index + step + items.length) % items.length]
    if (!next) return
    onChange(next.id)
    document.getElementById(tabId(idPrefix, next.id))?.focus()
  }

  return (
    <div role="tablist" aria-label={label} className={compact ? 'inline-flex gap-0.5 rounded-btn border border-ink/25 bg-black/5 p-0.5' : 'flex gap-1'}>
      {items.map((item, index) => {
        const selected = item.id === value
        return (
          <button
            key={item.id}
            id={tabId(idPrefix, item.id)}
            role="tab"
            type="button"
            aria-selected={selected}
            aria-controls={panelId(idPrefix, item.id)}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
            onKeyDown={(event) => move(event, index)}
            title={compact ? item.label : undefined}
            aria-label={compact ? item.label : undefined}
            className={compact
              ? `h-[28px] min-w-[44px] cursor-pointer rounded-[6px] border-0 px-3 font-heading text-note font-semibold transition-colors duration-150 ${selected ? 'bg-white/80 text-ink shadow-sm' : 'bg-transparent text-ink/60 hover:text-ink'}`
              : `border-b-[3px] px-4 py-3 font-heading text-[12px] font-semibold transition-colors duration-200 ${selected ? 'border-ink text-ink' : 'border-transparent text-ink-muted hover:text-ink'}`}
          >
            {compact ? item.short ?? item.label : item.label}
          </button>
        )
      })}
    </div>
  )
}
