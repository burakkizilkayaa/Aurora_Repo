import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import {
  MONTHS, isReady, missingPriceMonths, resolveSetting, validateSetting,
  type ServiceConfig, type ServiceId, type Setting,
} from '../model/services'
import { Badge, Button, Card, CheckIcon, ChevronIcon, InfoIcon } from '../ui'
import { formatPrice, monthList, openMonths, priceSummary, range, settingRuns, type Selection, type SettingRun, type TapMode } from './serviceUtils'

type Row = 'available' | 'trend' | Setting

const ROW_TITLE: Record<Row, string> = { available: 'Available', capacity: 'Capacity', price: 'Price', trend: 'Price trend' }

const rowHint = (row: Row, id: ServiceId) => {
  if (row === 'available') return 'Open for booking'
  if (row === 'price') return 'GBP per booking'
  if (row === 'trend') return 'Open months only'
  return id === 'desk' ? '% of desks bookable' : '% of space bookable'
}

/** 148px label column, then 12 month columns that are never narrower than the 70px field. */
const LABEL_COLUMN = 148
const MONTH_MIN = 78

export const serviceCardId = (id: ServiceId) => `service-${id}`

export type ServiceCardProps = {
  id: ServiceId
  service: ServiceConfig
  selected: Selection | null
  onPick: (id: ServiceId, lane: Setting, month: number, shift: boolean, meta: boolean) => void
  onSelectRange: (id: ServiceId, lane: Setting, months: number[]) => void
  /** Only one card is open at a time; the others show a one-line summary. */
  open: boolean
  onOpen: (id: ServiceId) => void
  /** Bulk-edit panel, shown inside the card while months of this service are selected. */
  editor?: ReactNode
  /** Short status line under the header, e.g. the undo note after a reset. */
  notice?: ReactNode
  onResetValues: (id: ServiceId) => void
  onToggle: (id: ServiceId, months: number[], on: boolean) => void
  onCommit: (id: ServiceId, setting: Setting, months: number[], value: number) => void
  /** Called while the pointer is dragged across month cells of one lane. */
  onDragSelect: (id: ServiceId, lane: Setting, from: number, to: number) => void
  /** Called when a drag that covered more than one cell is released. */
  onDragEnd: () => void
  /** Touch selection mode: what a tap on a field does. */
  tapMode: TapMode
}

type CellError = { key: string; message: string }

export const ServiceCard = ({ id, service, selected, onPick, onSelectRange, open, onOpen, editor, notice, onResetValues, onToggle, onCommit, onDragSelect, onDragEnd, tapMode }: ServiceCardProps) => {
  const bodyId = useId()
  const [anchor, setAnchor] = useState(0)
  const [error, setError] = useState<CellError | null>(null)
  const [drag, setDrag] = useState<{ lane: Setting; anchor: number } | null>(null)
  const moved = useRef(false)

  useEffect(() => {
    if (!drag) return
    const release = () => {
      setDrag(null)
      if (moved.current) onDragEnd()
      moved.current = false
    }
    window.addEventListener('mouseup', release)
    return () => window.removeEventListener('mouseup', release)
  }, [drag, onDragEnd])

  const dragEnter = (setting: Setting, m: number) => {
    if (!drag || drag.lane !== setting) return
    if (m === drag.anchor && !moved.current) return
    if (!moved.current) {
      moved.current = true
      // Leave the field that was pressed so the drag does not select its text.
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    }
    window.getSelection()?.removeAllRanges()
    setError(null)
    onDragSelect(id, setting, drag.anchor, m)
  }

  const openCount = service.available.filter(Boolean).length
  const missing = missingPriceMonths(service)
  const summary = priceSummary(service)
  const trendPoints: TrendPoint[] = MONTHS.map((_, m) => {
    const r = resolveSetting(service, 'price', m)
    return service.available[m] && r.value !== null ? { value: r.value, custom: r.source === 'custom' } : null
  })
  const customCount = (['capacity', 'price'] as Setting[]).reduce(
    (sum, setting) => sum + MONTHS.filter((_, m) => resolveSetting(service, setting, m).source === 'custom').length, 0)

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
    // Typing in one of several selected months sets all of them.
    const group = selected?.id === id && selected.lane === setting && selected.months.includes(m) ? selected.months : [m]
    if (group.length > 1 || resolveSetting(service, setting, m).value !== value) onCommit(id, setting, group, value)
  }

  return (
    <Card id={serviceCardId(id)} dense className="scroll-mt-16">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <h3 className="min-w-0 text-small">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={bodyId}
            onClick={() => onOpen(id)}
            className={`flex flex-col items-start rounded-sm border-0 bg-transparent p-0 text-left ${open ? 'cursor-default' : 'cursor-pointer'}`}
          >
            <span className="flex flex-wrap items-center gap-3">
              <ChevronIcon className={`size-4 shrink-0 transition-transform duration-300 motion-reduce:transition-none ${open ? 'rotate-180' : '-rotate-90'}`} />
              <span>{service.label}</span>
              {isReady(service)
                ? <Badge tone="success" icon={<CheckIcon />}>Ready</Badge>
                : <Badge tone="warning">Needs price: {monthList(missing)}</Badge>}
            </span>
            <span className="mt-1 block pl-7 text-ui font-normal text-gray-600">
              {summary
                ? <>Price <b className="font-heading font-semibold text-ink">{summary.min === summary.max ? formatPrice(summary.min) : `${formatPrice(summary.min)}–${formatPrice(summary.max)}`}</b> · average <b className="font-heading font-semibold text-ink">{formatPrice(Math.round(summary.average * 100) / 100)}</b> over {summary.priced} priced open {summary.priced === 1 ? 'month' : 'months'}</>
                : 'No priced open months yet.'}
            </span>
          </button>
        </h3>
        <div className="flex items-center gap-4">
          {open && (
            <button
              type="button"
              disabled={customCount === 0}
              onClick={() => onResetValues(id)}
              className="cursor-pointer border-0 bg-transparent p-0 text-ui font-semibold text-ink underline underline-offset-2 hover:text-ink-soft disabled:cursor-not-allowed disabled:text-gray-600 disabled:no-underline"
            >
              Reset values ({customCount} custom)
            </button>
          )}
          {!open && <MiniPriceBars points={trendPoints} />}
          <span aria-live="polite" className="text-ui text-gray-600">
            <b className="font-heading font-semibold text-ink">{openCount} of 12</b> months open
          </span>
          {open && (
            <Button variant="white" size="sm" onClick={() => onToggle(id, range(0, 11), openCount !== 12)}>
              {openCount === 12 ? 'Turn all off' : 'Turn all on'}
            </Button>
          )}
        </div>
      </div>

      <div
        id={bodyId}
        inert={!open}
        className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="pt-3">
      {notice}

      <div className="overflow-x-auto rounded-field border border-gray-300">
        <table
          className={`table-fixed border-collapse text-center ${drag ? 'select-none [&_input]:cursor-crosshair' : ''}`}
          style={{ minWidth: LABEL_COLUMN + 12 * MONTH_MIN, width: 'calc(100% + 2px)', margin: -1 }}
        >
          <caption className="sr-only">{service.label} by month, 2027: availability, capacity, price and price trend</caption>
          <colgroup>
            <col style={{ width: LABEL_COLUMN }} />
            {MONTHS.map((month) => <col key={month} />)}
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 border border-gray-300 bg-gray-100 px-3 py-1 text-left font-heading text-caption font-semibold text-gray-600">
                <RowLabel row="available" id={id} />
              </th>
              {MONTHS.map((month, m) => (
                <th key={month} scope="col" className="border border-gray-300 bg-gray-100 p-0">
                  <MonthCheckbox
                    month={month}
                    on={service.available[m]}
                    label={`${service.label} available in ${month}`}
                    onToggle={(shift) => toggle(m, shift)}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(['capacity', 'price'] as Setting[]).map((setting) => (
              <tr key={setting}>
                <th scope="row" className="sticky left-0 z-10 border border-gray-300 bg-white px-3 py-1.5 text-left font-normal">
                  <RowLabel row={setting} id={id} onSelectAll={() => { setError(null); onSelectRange(id, setting, range(0, 11)) }} />
                </th>
                {MONTHS.map((month, m) => {
                  const r = resolveSetting(service, setting, m)
                  return (
                    <td key={month} className="h-px border border-gray-300 p-0">
                      <CellInput
                        setting={setting}
                        value={r.value}
                        custom={r.source === 'custom'}
                        off={!service.available[m]}
                        selected={selected?.id === id && selected.lane === setting && selected.months.includes(m)}
                        invalid={error?.key === `${setting}-${m}`}
                        label={`${service.label} ${setting} in ${month}${r.source === 'custom' ? ', custom' : r.value === null ? ', not set' : ', default'}${service.available[m] ? '' : ', service off'}`}
                        onSelect={(shift, meta) => { setError(null); onPick(id, setting, m, shift, meta) }}
                        onDragStart={() => { moved.current = false; setDrag({ lane: setting, anchor: m }) }}
                        onDragEnter={() => dragEnter(setting, m)}
                        onCommit={(text) => commit(setting, m, text)}
                        tapMode={tapMode}
                      />
                    </td>
                  )
                })}
              </tr>
            ))}
            <tr>
              <th scope="row" className="sticky left-0 z-10 border border-gray-300 bg-gray-100 px-3 py-1.5 text-left font-normal">
                <RowLabel row="trend" id={id} />
              </th>
              <td colSpan={12} className="border border-gray-300 bg-white px-0 py-1.5">
                <PriceTrend points={trendPoints} />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {error && <p role="alert" className="mt-2 text-caption font-semibold text-[#a84a00]">{error.message}</p>}

      {editor}

      <WrittenCheck service={service} />

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 rounded-field bg-gray-100 px-4 py-2 text-note text-gray-600">
        <span className="flex items-center gap-2">
          <InfoIcon className="size-4 shrink-0" />
          Turning a month off keeps its capacity and price. They come back when you turn it on again.
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden className="inline-block h-[14px] w-[20px] rounded-[4px] border border-gray-300 bg-gray-100" />
          Off
        </span>
      </div>
          </div>
        </div>
      </div>
    </Card>
  )
}

type RowLabelProps = { row: Row; id: ServiceId; onSelectAll?: () => void }

const runText = (setting: Setting, run: SettingRun) => {
  const value = run.value === null ? 'Not set' : setting === 'price' ? formatPrice(run.value) : `${run.value}%`
  return { value, source: run.value === null ? '' : run.source, months: monthList(range(run.from, run.to)) }
}

/** The same information as the grid, in words, so the setup can be checked line by line. */
const WrittenCheck = ({ service }: { service: ServiceConfig }) => {
  const open = openMonths(service)
  return (
    <div role="group" aria-label={`${service.label}: written check`} className="mt-2 flex flex-col gap-x-[26px] gap-y-1 rounded-field border border-line px-4 py-2 text-ui sm:flex-row">
      <p className="shrink-0 font-heading font-semibold sm:w-[122px]">Check</p>
      {open.length === 0 ? (
        <p className="text-gray-600">Off all year. Capacity and price are kept for when it is turned on.</p>
      ) : (
        <dl className="grid min-w-0 flex-1 grid-cols-[72px_1fr] gap-x-4 gap-y-0.5">
          <dt className="text-gray-600">Open</dt>
          <dd>{monthList(open)}</dd>
          {(['capacity', 'price'] as Setting[]).map((setting) => (
            <div key={setting} className="contents">
              <dt className="text-gray-600">{setting === 'capacity' ? 'Capacity' : 'Price'}</dt>
              <dd className="flex flex-wrap gap-x-4">
                {settingRuns(service, setting).map((run) => {
                  const text = runText(setting, run)
                  return (
                    <span key={`${run.from}-${run.value}`}>
                      <span className={`rounded-sm px-1 ${run.value === null ? 'text-gray-600' : ''}`}>
                        {text.value}{text.source && ` ${text.source}`}
                      </span>{' '}
                      {text.months}
                    </span>
                  )
                })}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}

type TrendPoint = { value: number; custom: boolean } | null

const MONTH_INITIALS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']

/** A year at a glance for a collapsed card: one bar per month, as tall as its price. Yellow = custom price, teal = default price, dashed = closed or not priced. */
const MiniPriceBars = ({ points }: { points: TrendPoint[] }) => {
  const max = Math.max(0, ...points.map((p) => p?.value ?? 0))
  return (
    <div aria-hidden title="Price by month. Dashed = closed or not priced" className="flex items-end gap-[3px]">
      {points.map((point, m) => (
        <div key={m} className="flex w-[14px] flex-col items-center gap-0.5">
          <div className="flex h-[26px] w-full items-end">
            {point && max > 0
              ? <span className={`block w-full rounded-t-[2px] bg-teal`} style={{ height: `${Math.max(4, Math.round((point.value / max) * 26))}px` }} />
              : <span className="mb-px block w-full border-t-2 border-dashed border-gray-300" />}
          </div>
          <span className="text-[11px] leading-none text-gray-600">{MONTH_INITIALS[m]}</span>
        </div>
      ))}
    </div>
  )
}

const TREND_HEIGHT = 48
const TREND_TOP = 18
const TREND_BOTTOM = 36

/** Step line of the price across the year. Breaks where a month is off or unpriced; the value is labelled where it changes. */
const PriceTrend = ({ points }: { points: TrendPoint[] }) => {
  const values = points.flatMap((p) => (p ? [p.value] : []))
  const min = Math.min(...values)
  const max = Math.max(...values)
  const x = (m: number) => `${((m + 0.5) / 12) * 100}%`
  const y = (value: number) => (max === min ? (TREND_TOP + TREND_BOTTOM) / 2 : TREND_BOTTOM - ((value - min) / (max - min)) * (TREND_BOTTOM - TREND_TOP))

  return (
    <div aria-hidden className="relative" style={{ height: TREND_HEIGHT }}>
      <svg width="100%" height={TREND_HEIGHT} className="absolute inset-0 overflow-visible">
        {points.map((point, m) => {
          const next = points[m + 1]
          if (!point || !next) return null
          return (
            <g key={`line-${m}`} stroke="#1d1d1d" strokeWidth="2" strokeLinecap="round">
              <line x1={x(m)} y1={y(point.value)} x2={x(m + 1)} y2={y(point.value)} />
              {next.value !== point.value && <line x1={x(m + 1)} y1={y(point.value)} x2={x(m + 1)} y2={y(next.value)} />}
            </g>
          )
        })}
        {points.map((point, m) => point && (
          <g key={`dot-${m}`}>
            <circle cx={x(m)} cy={y(point.value)} r="5" fill="#ffffff" stroke="#1d1d1d" strokeWidth="1.5" />
            {points[m - 1]?.value !== point.value && (
              <text
                x={x(m)}
                y={(points[m - 1]?.value ?? 0) > point.value ? y(point.value) + 19 : y(point.value) - 11}
                textAnchor="middle"
                className="fill-ink font-heading text-note font-semibold"
              >
                {formatPrice(point.value)}
              </text>
            )}
          </g>
        ))}
      </svg>
      {points.map((point, m) => !point && (
        <span
          key={`gap-${m}`}
          className="absolute bottom-[14px] block w-[18px] -translate-x-1/2 border-t-2 border-dashed border-gray-300"
          style={{ left: `${((m + 0.5) / 12) * 100}%` }}
        />
      ))}
    </div>
  )
}

const RowLabel = ({ row, id, onSelectAll }: RowLabelProps) => {
  const text = (
    <>
      <span className="font-heading text-ui font-semibold text-ink">{ROW_TITLE[row]}</span>
      <span className="mt-0.5 text-note text-gray-600">{rowHint(row, id)}</span>
    </>
  )
  if (!onSelectAll) return <div className="flex flex-col text-left leading-tight">{text}</div>
  return (
    <button
      type="button"
      onClick={onSelectAll}
      title="Select all 12 months"
      aria-label={`${ROW_TITLE[row]}: select all 12 months`}
      className="flex cursor-pointer flex-col rounded-sm border-0 bg-transparent p-0 text-left leading-tight hover:underline"
    >
      {text}
    </button>
  )
}

type MonthCheckboxProps = { month: string; on: boolean; label: string; onToggle: (shift: boolean) => void }

/** The month name and its availability checkbox in one place: checked means the service is open that month. Shift-click extends a range. */
const MonthCheckbox = ({ month, on, label, onToggle }: MonthCheckboxProps) => (
  <label className="flex cursor-pointer items-center justify-center gap-2 py-1">
    <input
      type="checkbox"
      checked={on}
      aria-label={label}
      onChange={() => undefined}
      onClick={(e) => onToggle(e.shiftKey)}
      className="app-checkbox"
    />
    <span aria-hidden className={`font-heading text-caption font-semibold ${on ? 'text-ink' : 'text-gray-600'}`}>{month}</span>
  </label>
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
  onDragStart: () => void
  onDragEnter: () => void
  tapMode: TapMode
}

const wrapperStyle = (off: boolean, invalid: boolean) => {
  if (invalid) return 'bg-white text-ink ring-2 ring-inset ring-orange-strong'
  return off ? 'bg-gray-100 text-gray-600' : 'bg-white text-ink hover:bg-gray-50'
}

const CellInput = ({ setting, value, off, selected, invalid, label, onSelect, onCommit, onDragStart, onDragEnter, tapMode }: CellInputProps) => {
  const [draft, setDraft] = useState<string | null>(null)
  const cancelled = useRef(false)
  const freshFocus = useRef(false)
  const shown = draft ?? (value === null ? '' : setting === 'price' && !Number.isInteger(value) ? value.toFixed(2) : String(value))
  const notSet = value === null

  return (
    <div
      onMouseDown={(e) => { if (tapMode === 'one' && e.button === 0 && !e.shiftKey && !e.metaKey && !e.ctrlKey) onDragStart() }}
      onMouseEnter={onDragEnter}
      className={`flex h-full min-h-[36px] w-full items-center justify-center gap-1 px-1 text-note focus-within:ring-2 focus-within:ring-inset focus-within:ring-ink ${wrapperStyle(off, invalid)} ${selected ? 'not-focus-within:ring-2 not-focus-within:ring-inset not-focus-within:ring-ink' : ''}`}
    >
      {setting === 'price' && !notSet && <span aria-hidden className="text-gray-600">£</span>}
      <input
        aria-label={label}
        aria-invalid={invalid}
        inputMode="decimal"
        value={shown}
        placeholder="Not set"
        onMouseDown={(e) => {
          if (tapMode !== 'one') {
            e.preventDefault()
            onSelect(tapMode === 'range', tapMode === 'add')
            return
          }
          if (e.shiftKey || e.metaKey || e.ctrlKey) {
            e.preventDefault()
            onSelect(e.shiftKey, e.metaKey || e.ctrlKey)
          }
        }}
        onFocus={(e) => { cancelled.current = false; freshFocus.current = true; e.currentTarget.select(); if (!selected) onSelect(false, false) }}
        onMouseUp={(e) => { if (freshFocus.current) e.preventDefault(); freshFocus.current = false }}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          if (draft !== null && !cancelled.current) onCommit(draft)
          setDraft(null)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key === 'Escape') { cancelled.current = true; e.currentTarget.blur() }
        }}
        className={`h-[22px] min-w-[2ch] max-w-full bg-transparent text-center text-note leading-[22px] tabular-nums outline-none [field-sizing:content] focus-visible:outline-none ${notSet ? 'w-full' : ''} ${off ? 'placeholder:text-gray-600' : 'placeholder:text-gray-600'}`}
      />
      {setting === 'capacity' && !notSet && <span aria-hidden className="text-gray-600">%</span>}
    </div>
  )
}
