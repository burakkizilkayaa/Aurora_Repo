import { useRef, useState } from 'react'
import {
  MONTHS, isReady, missingPriceMonths, resolveSetting, validateSetting,
  type ServiceConfig, type ServiceId, type Setting,
} from '../model/services'
import { Badge, Button, Card } from '../ui'
import { monthList, range, type Selection } from './serviceUtils'

const ROW_LABEL: Record<'available' | Setting, { title: string; hint: string }> = {
  available: { title: 'Available', hint: 'Open for booking' },
  capacity: { title: 'Capacity', hint: '% of spaces bookable' },
  price: { title: 'Price', hint: '£ per booking' },
}

const GRID = 'grid grid-cols-[112px_repeat(12,minmax(0,1fr))] items-center gap-x-1'

export type ServiceCardProps = {
  id: ServiceId
  service: ServiceConfig
  selected: Selection | null
  onPick: (id: ServiceId, lane: Setting, month: number, shift: boolean, meta: boolean) => void
  onToggle: (id: ServiceId, months: number[], on: boolean) => void
  onCommit: (id: ServiceId, setting: Setting, month: number, value: number) => void
}

type CellError = { key: string; message: string }

export const ServiceCard = ({ id, service, selected, onPick, onToggle, onCommit }: ServiceCardProps) => {
  const [anchor, setAnchor] = useState(0)
  const [error, setError] = useState<CellError | null>(null)

  const openCount = service.available.filter(Boolean).length
  const missing = missingPriceMonths(service)

  const toggle = (m: number, shift: boolean) => {
    const next = !service.available[m]
    onToggle(id, shift ? range(Math.min(anchor, m), Math.max(anchor, m)) : [m], next)
    if (!shift) setAnchor(m)
  }

  const commit = (setting: Setting, m: number, text: string) => {
    const trimmed = text.trim()
    if (trimmed === '') return setError(null)
    const value = Number(trimmed)
    const message = validateSetting(setting, value)
    if (message) return setError({ key: `${setting}-${m}`, message: `${MONTHS[m]} ${setting}: ${message}` })
    setError(null)
    if (resolveSetting(service, setting, m).value !== value) onCommit(id, setting, m, value)
  }

  return (
    <Card
      title={service.label}
      action={
        <div className="flex flex-wrap items-center gap-3">
          <span aria-live="polite" className="text-small text-gray-600">
            <b className="font-heading text-ink">{openCount} of 12</b> months open
          </span>
          {isReady(service)
            ? <Badge tone="success">Ready</Badge>
            : <Badge tone="warning">Needs price: {monthList(missing)}</Badge>}
          <Button variant="white" size="sm" onClick={() => onToggle(id, range(0, 11), openCount !== 12)}>
            {openCount === 12 ? 'Turn all off' : 'Turn all on'}
          </Button>
        </div>
      }
    >
      <p className="mb-4 text-small text-gray-600">Set availability, capacity and price for each month.</p>

      <div className="overflow-x-auto pb-2">
        <div className="min-w-[800px]">
          <div className={`${GRID} border-b border-line pb-2 text-center text-caption`}>
            <span className="text-left font-heading text-caption font-semibold uppercase tracking-wide text-gray-600">Month</span>
            {MONTHS.map((month, m) => (
              <span key={month} className={`font-heading font-semibold ${service.available[m] ? 'text-ink' : 'text-gray-600'}`}>{month}</span>
            ))}
          </div>

          <div className={`${GRID} border-b border-line py-3`}>
            <RowLabel row="available" />
            {MONTHS.map((month, m) => (
              <Switch
                key={month}
                on={service.available[m]}
                label={`${service.label} available in ${month}`}
                onToggle={(shift) => toggle(m, shift)}
              />
            ))}
          </div>

          {(['capacity', 'price'] as Setting[]).map((setting, i) => (
            <div key={setting} className={`${GRID} py-3 ${i === 0 ? 'border-b border-line' : ''}`}>
              <RowLabel row={setting} />
              {MONTHS.map((month, m) => {
                const r = resolveSetting(service, setting, m)
                return (
                  <CellInput
                    key={month}
                    setting={setting}
                    value={r.value}
                    custom={r.source === 'custom'}
                    off={!service.available[m]}
                    selected={selected?.id === id && selected.lane === setting && selected.months.includes(m)}
                    invalid={error?.key === `${setting}-${m}`}
                    label={`${service.label} ${setting} in ${month}${r.source === 'custom' ? ', custom' : r.value === null ? ', not set' : ', default'}${service.available[m] ? '' : ', service off'}`}
                    onSelect={(shift, meta) => { setError(null); onPick(id, setting, m, shift, meta) }}
                    onCommit={(text) => commit(setting, m, text)}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>

      {error && <p role="alert" className="mt-2 text-caption font-semibold text-[#a84a00]">{error.message}</p>}
      <p className="mt-3 text-caption text-gray-600">
        Turning a service off keeps its stored values; they return when it is switched on again.
      </p>
    </Card>
  )
}

const RowLabel = ({ row }: { row: 'available' | Setting }) => (
  <div className="flex flex-col text-left leading-tight">
    <span className="font-heading text-small font-semibold text-ink">{ROW_LABEL[row].title}</span>
    <span className="text-caption text-gray-600">{ROW_LABEL[row].hint}</span>
  </div>
)

type SwitchProps = { on: boolean; label: string; onToggle: (shift: boolean) => void }

const Switch = ({ on, label, onToggle }: SwitchProps) => (
  <div className="flex justify-center">
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={(e) => onToggle(e.shiftKey)}
      className={`relative h-[30px] w-[52px] cursor-pointer rounded-pill border-0 transition-colors duration-150 ${on ? 'bg-ink' : 'bg-gray-400'}`}
    >
      <span
        aria-hidden
        className={`absolute top-[3px] size-6 rounded-pill bg-white shadow transition-[left] duration-150 ${on ? 'left-[25px]' : 'left-[3px]'}`}
      />
    </button>
  </div>
)

type CellInputProps = {
  setting: Setting
  value: number | null
  custom: boolean
  off: boolean
  selected: boolean
  invalid: boolean
  label: string
  onSelect: (shift: boolean, meta: boolean) => void
  onCommit: (text: string) => void
}

const wrapperStyle = (custom: boolean, off: boolean, notSet: boolean, invalid: boolean) => {
  if (invalid) return 'border-2 border-orange-strong bg-white text-ink'
  if (notSet) return 'border-dashed border-orange-strong bg-white text-ink'
  if (off) return custom ? 'border-gray-600 bg-white font-semibold text-gray-600' : 'border-dashed border-gray-300 bg-white text-gray-600'
  if (custom) return 'border-ink bg-brand-tint font-semibold text-ink'
  return 'border-line bg-gray-100 text-gray-600 hover:border-gray-400'
}

const CellInput = ({ setting, value, custom, off, selected, invalid, label, onSelect, onCommit }: CellInputProps) => {
  const [draft, setDraft] = useState<string | null>(null)
  const cancelled = useRef(false)
  const shown = draft ?? (value === null ? '' : String(value))

  return (
    <div
      className={`flex h-10 items-center justify-center gap-px rounded-sm border px-1 text-small focus-within:ring-2 focus-within:ring-ink ${wrapperStyle(custom, off, value === null, invalid)} ${selected ? 'ring-2 ring-ink ring-offset-2' : ''}`}
    >
      {setting === 'price' && value !== null && <span aria-hidden>£</span>}
      <input
        aria-label={label}
        aria-invalid={invalid}
        inputMode="decimal"
        value={shown}
        placeholder="Not set"
        onMouseDown={(e) => {
          if (e.shiftKey || e.metaKey || e.ctrlKey) {
            e.preventDefault()
            onSelect(e.shiftKey, e.metaKey || e.ctrlKey)
          }
        }}
        onFocus={() => { cancelled.current = false; if (!selected) onSelect(false, false) }}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          if (draft !== null && !cancelled.current) onCommit(draft)
          setDraft(null)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key === 'Escape') { cancelled.current = true; e.currentTarget.blur() }
        }}
        className="min-w-[2ch] max-w-full bg-transparent text-center tabular-nums outline-none [field-sizing:content] placeholder:text-[#a84a00]"
      />
      {setting === 'capacity' && value !== null && <span aria-hidden>%</span>}
    </div>
  )
}
