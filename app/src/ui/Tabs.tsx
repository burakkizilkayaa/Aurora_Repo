import type { KeyboardEvent } from 'react'

export type TabItem = { id: string; label: string }

export type TabsProps = {
  items: TabItem[]
  value: string
  onChange: (id: string) => void
  /** Prefix used to link each tab to its panel via aria-controls. */
  idPrefix: string
  label: string
}

export const tabId = (prefix: string, id: string) => `${prefix}-tab-${id}`
export const panelId = (prefix: string, id: string) => `${prefix}-panel-${id}`

export const Tabs = ({ items, value, onChange, idPrefix, label }: TabsProps) => {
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
    <div role="tablist" aria-label={label} className="flex gap-1">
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
            className={`border-b-[3px] px-4 py-3 font-heading text-[12px] font-semibold transition-colors duration-200 ${selected ? 'border-ink text-ink' : 'border-transparent text-ink-muted hover:text-ink'}`}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
