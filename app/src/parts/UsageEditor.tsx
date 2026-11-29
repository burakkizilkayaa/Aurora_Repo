import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import {
  DAY_COUNT, applyRangeEdit, dayDate, dayKind, daysOfKind, effectiveSlot, formatSlot,
  setException, setPatternValue, slotOf, type PatternKind, type SlotSource, type UsageState,
} from '../model/usage'
import { Button, Card, ChevronIcon, Tag } from '../ui'
import { parsePastedValues } from './usagePaste'
import { checkValueText } from './usageValues'
import { describeLayers, slotLayers } from './usageLayers'
import { LAYERS, LEVELS, NO_FILTER, autoHourRange, isFiltered, matchesLayer, matchesLevel, visibleDays, visibleHours, type MapFilter, type UsageLevel } from './usageFilter'
import type { UsageStore } from './useUsageStore'

type Scope = 'selection' | 'pattern'
type Entry = { label: string; prev: UsageState }

const KINDS: PatternKind[] = ['weekday', 'weekend', 'holiday']
const dayName = (d: number) => dayDate(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
const hh = (h: number) => `${String(h).padStart(2, '0')}:00`
/** "5–8, 12–16": the dates of a pattern's days, with consecutive dates joined. */
const datesOf = (kind: PatternKind) => {
  const groups: number[][] = []
  daysOfKind(kind).map((d) => dayDate(d).getUTCDate()).forEach((date) => {
    const last = groups[groups.length - 1]
    if (last && date === (last[last.length - 1] ?? -9) + 1) last.push(date)
    else groups.push([date])
  })
  return groups.map((g) => (g.length === 1 ? `${g[0]}` : `${g[0]}–${g[g.length - 1]}`)).join(', ')
}

const DAY_COLUMN = 118
const KIND_COLUMN = 84
const CELL_MIN = 38

/** Usage bands, the same ones as the usage filter. Teal is Part 1's accent; ink on the light bands and white on the dark one both pass 4.5:1. */
const bandOf = (value: number) => (value === 0 ? 'zero' : value < 30 ? 'low' : value < 60 ? 'medium' : 'high')

/** A cell of the table: the fill says how much (teal bands), yellow says the manager changed it, the outline says it is a preview. */
const cellStyle = (source: SlotSource, value: number, preview: boolean, striped: boolean) => {
  if (source !== 'pattern' && !preview) return 'bg-brand-tint font-semibold text-ink'
  const band = bandOf(value)
  const fill = band === 'zero' ? `${striped ? 'bg-gray-100' : 'bg-white'} text-gray-600` : band === 'low' ? 'bg-heat-low text-ink' : band === 'medium' ? 'bg-heat-mid text-ink' : 'bg-teal text-white'
  return `${fill} ${preview ? 'font-semibold' : 'font-medium'}`
}

const SOURCE_BAR: Record<SlotSource, string> = {
  pattern: 'bg-gray-600',
  range: 'bg-teal',
  exception: 'bg-orange-strong',
}

export const UsageEditor = ({ store }: { store: UsageStore }) => {
  const filterPanelId = useId()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const { usage, setUsage, status, reset } = store
  const [history, setHistory] = useState<Entry[]>([])
  const [day, setDay] = useState(8)
  const [hours, setHours] = useState<[number, number]>([9, 15])
  const [scope, setScope] = useState<Scope>('selection')
  const [input, setInput] = useState('')
  const [replaceOk, setReplaceOk] = useState(false)
  const [hover, setHover] = useState<{ d: number; h: number } | null>(null)
  const [hoverHour, setHoverHour] = useState<number | null>(null)
  /** True while the first selected cell shows a text box: it mirrors the value box of the Edit panel. */
  const [editing, setEditing] = useState(false)
  const [filter, setFilter] = useState<MapFilter>(NO_FILTER)
  /** null = the default view (07:00–21:00, widened if a value above 0% sits outside it). */
  const [hourRange, setHourRange] = useState<[number, number] | null>(null)
  const [pasteOpen, setPasteOpen] = useState(false)
  const [pasteText, setPasteText] = useState('')
  const [pasteError, setPasteError] = useState<string | null>(null)
  const drag = useRef<{ day: number; start: number; moved: boolean } | null>(null)
  const suppressClick = useRef(false)

  const from = Math.min(...hours)
  const to = Math.max(...hours)
  const count = to - from + 1
  const kind = dayKind(day)
  const slots = Array.from({ length: count }, (_, i) => slotOf(day, from + i))

  const check = checkValueText(input)
  const parsed = check.values
  const values = parsed.length === 1 ? new Array<number>(count).fill(parsed[0] ?? 0) : parsed
  const invalid = check.problem
  const lengthError = parsed.length > 1 && parsed.length !== count ? `Enter 1 value or exactly ${count} values (got ${parsed.length}).` : null
  const error = input.trim() === '' ? null : invalid ?? lengthError
  const ready = input.trim() !== '' && !error && values.length === count

  const existing = count === 1 ? usage.exceptions[slots[0] ?? -1] : undefined
  const replacing = scope === 'selection' && count === 1 && existing !== undefined
  const exceptionsInRange = scope === 'selection' && count > 1 ? slots.filter((s) => usage.exceptions[s] !== undefined) : []

  /** What a cell would show after the pending change, or null when the change does not touch it. */
  const previewFor = (d: number, h: number): number | null => {
    if (!ready || h < from || h > to) return null
    const current = effectiveSlot(usage, slotOf(d, h))
    if (scope === 'pattern') {
      // range edits and exceptions stay on top of a changed pattern
      return dayKind(d) === kind && current.source === 'pattern' ? values[h - from] ?? null : null
    }
    if (d !== day) return null
    if (count > 1 && current.source === 'exception') return null
    return values[h - from] ?? null
  }

  const activeFilters = [filter.kind !== 'all', hourRange !== null, filter.level !== 'any', filter.layer !== 'all'].filter(Boolean).length
  const shownDays = visibleDays(filter)
  const [autoFrom, autoTo] = autoHourRange((d, h) => Math.max(effectiveSlot(usage, slotOf(d, h)).value, previewFor(d, h) ?? 0))
  const autoHours = hourRange === null
  const [rangeFrom, rangeTo] = hourRange ?? [autoFrom, autoTo]
  const shownHours = visibleHours({ ...filter, fromHour: rangeFrom, toHour: rangeTo })
  const chooseHours = (a: number, b: number) => setHourRange(a === autoFrom && b === autoTo ? null : [a, b])
  const filtersActive = isFiltered(filter) || hourRange !== null
  const matching = shownDays.reduce((total, d) => total + shownHours.filter((h) => {
    const c = effectiveSlot(usage, slotOf(d, h))
    return matchesLevel(filter.level, c.value) && matchesLayer(filter.layer, c.source)
  }).length, 0)

  /** What the pending scope covers right now, by layer: used to explain what a change will and will not touch. */
  const scopeSlots = scope === 'pattern' ? daysOfKind(kind).flatMap((d) => slots.map((_, i) => slotOf(d, from + i))) : slots
  const scopeCounts = scopeSlots.reduce((acc, slot) => { acc[effectiveSlot(usage, slot).source]++; return acc }, { pattern: 0, range: 0, exception: 0 })
  const kindStats = (k: PatternKind) => {
    const all = daysOfKind(k).flatMap((d) => Array.from({ length: 24 }, (_, h) => effectiveSlot(usage, slotOf(d, h)).source))
    return { range: all.filter((src) => src === 'range').length, exception: all.filter((src) => src === 'exception').length }
  }

  const commit = (label: string, next: UsageState) => {
    setHistory((h) => [...h, { label, prev: usage }])
    setUsage(next)
    setInput('')
    setEditing(false)
    setReplaceOk(false)
  }

  const startEdit = (initial?: string) => {
    if (initial !== undefined) setInput(initial)
    setEditing(true)
  }

  const cancelEdit = () => {
    setInput('')
    setEditing(false)
  }

  const apply = () => {
    if (!ready || (replacing && !replaceOk)) return
    if (scope === 'pattern') {
      let next = usage
      values.forEach((v, i) => { next = setPatternValue(next, kind, from + i, v) })
      commit(`${kind} pattern ${hh(from)}–${hh(to + 1)}`, next)
    } else if (count === 1) {
      commit(`single slot ${formatSlot(slots[0] ?? 0)}: ${effectiveSlot(usage, slots[0] ?? 0).value}% → ${values[0] ?? 0}%`, setException(usage, slots[0] ?? 0, values[0] ?? 0))
    } else {
      commit(`range ${dayName(day)} ${hh(from)}–${hh(to)}`, applyRangeEdit(usage, slots[0] ?? 0, values))
    }
  }

  const undo = () => {
    const last = history[history.length - 1]
    if (!last) return
    setUsage(last.prev)
    setHistory(history.slice(0, -1))
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !(e.target instanceof HTMLInputElement)) { e.preventDefault(); undo() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const pickHour = (h: number, shift: boolean) => setHours(shift ? [hours[0], h] : [h, h])
  /** Clicking a day name selects all 24 hours of that day, like clicking a row label in Part 1 selects all 12 months. */
  const pickDay = (d: number) => {
    setDay(d)
    setHours([0, 23])
    setInput('')
  }

  /** Clicking a pattern card selects that pattern: the day moves to its first day and the edit scope becomes "every day of this pattern". */
  const pickKind = (k: PatternKind) => {
    const first = daysOfKind(k)[0]
    if (first === undefined) return
    setDay(first)
    setScope('pattern')
    setInput('')
    setReplaceOk(false)
  }

  const pickCell = (d: number, h: number, shift: boolean) => {
    if (suppressClick.current) return
    if (d !== day) { setDay(d); setHours([h, h]) } else pickHour(h, shift)
    setInput('')
  }

  /** Dragging across hours of one day selects them; a plain click still selects one hour. */
  const startDrag = (d: number, h: number) => { drag.current = { day: d, start: h, moved: false } }
  const dragTo = (d: number, h: number) => {
    const g = drag.current
    if (!g || d !== g.day || (h === g.start && !g.moved)) return
    if (!g.moved) window.getSelection()?.removeAllRanges()
    g.moved = true
    setDay(d)
    setHours([g.start, h])
    setInput('')
  }

  useEffect(() => {
    const end = () => {
      if (drag.current?.moved) {
        suppressClick.current = true
        setTimeout(() => { suppressClick.current = false }, 0)
      }
      drag.current = null
    }
    window.addEventListener('mouseup', end)
    return () => window.removeEventListener('mouseup', end)
  }, [])

  /** Turns pasted values (a spreadsheet column or row) into the editor's value field; scope and preview still come next. */
  const applyPasted = () => {
    const result = parsePastedValues(pasteText, from)
    if (!result.ok) return setPasteError(result.error)
    setHours([result.firstHour, result.firstHour + result.values.length - 1])
    setInput(result.values.join(', '))
    setReplaceOk(false)
    setPasteError(null)
    setPasteText('')
    setPasteOpen(false)
  }

  return (
    <div className="space-y-4">
      <Card dense title="Daily patterns and assigned days">
        <div className="grid gap-3 md:grid-cols-3" aria-label="Daily patterns">
          {KINDS.map((k) => {
            const st = kindStats(k)
            const parts = [st.exception > 0 && `${st.exception} ${st.exception === 1 ? 'exception' : 'exceptions'}`, st.range > 0 && `${st.range} range-edited ${st.range === 1 ? 'hour' : 'hours'}`].filter(Boolean)
            return (
              <button
                key={k}
                type="button"
                aria-pressed={k === kind && scope === 'pattern'}
                title={`Select the ${k} pattern: an edit then applies to every ${k} day`}
                onClick={() => pickKind(k)}
                className={`cursor-pointer rounded-md border-2 px-3 py-2 text-left ${k === kind ? 'border-brand bg-brand-vanilla' : 'border-line bg-white hover:border-gray-400'}`}
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="block">
                    <span className="block font-heading text-small font-semibold capitalize">{k}</span>
                    <span className="block text-note text-gray-600">{datesOf(k)} Apr · {daysOfKind(k).length} days</span>
                  </span>
                  <span className="flex h-8 w-[120px] items-end gap-px" aria-hidden>
                    {usage.patterns[k].map((v, h) => <span key={h} className="block flex-1 bg-gray-400" style={{ height: `${Math.max(v, 2)}%` }} />)}
                  </span>
                </span>
                <span className="mt-1 block text-note text-gray-600">{parts.length > 0 ? `On top: ${parts.join(', ')}` : 'Nothing on top of the pattern'}</span>
              </button>
            )
          })}
        </div>
      </Card>

      <Card
        dense
        title="5–18 April 2027 (UTC), hourly"
        action={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <div role="group" aria-label="Colour legend" className="flex flex-wrap items-center gap-2">
              <Tag label="0%" swatch="#ffffff" />
              <Tag label="1–29%" swatch="#e1f0f0" />
              <Tag label="30–59%" swatch="#9ccdcf" />
              <Tag label="60–100%" swatch="#288184" />
              <Tag label="Custom value" swatch="#ffcc00" />
            </div>
            <button
              type="button"
              aria-expanded={filtersOpen}
              aria-controls={filterPanelId}
              onClick={() => setFiltersOpen((open) => !open)}
              className="inline-flex h-[38px] cursor-pointer items-center gap-2 rounded-btn border border-gray-300 bg-white px-4 text-ui font-semibold text-ink hover:bg-gray-100"
            >
              Filters{activeFilters > 0 ? ` (${activeFilters})` : ''}
              <ChevronIcon className={`size-3.5 transition-transform duration-200 motion-reduce:transition-none ${filtersOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>
        }
      >
        <div id={filterPanelId} role="group" aria-label="Filter the map" hidden={!filtersOpen} className="mb-3 space-y-3 rounded-field border border-line p-3">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <div role="group" aria-label="Day type" className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-heading text-note font-semibold">Days</span>
              {(['all', 'weekday', 'weekend', 'holiday'] as const).map((k) => (
                <FilterChip key={k} active={filter.kind === k} onClick={() => setFilter({ ...filter, kind: k })}>{k === 'all' ? 'All' : k[0]?.toUpperCase() + k.slice(1)}</FilterChip>
              ))}
            </div>
            <div role="group" aria-label="Hour range" className="flex items-center gap-1.5">
              <span className="mr-1 font-heading text-note font-semibold">Hours</span>
              <HourSelect label="From hour" value={rangeFrom} onChange={(h) => chooseHours(h, Math.max(h, rangeTo))} />
              <span aria-hidden className="text-note text-gray-600">to</span>
              <HourSelect label="To hour" value={rangeTo} onChange={(h) => chooseHours(Math.min(h, rangeFrom), h)} />
              <FilterChip active={rangeFrom === 0 && rangeTo === 23} onClick={() => setHourRange(rangeFrom === 0 && rangeTo === 23 ? null : [0, 23])}>All 24 hours</FilterChip>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <div role="group" aria-label="Usage level" className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-heading text-note font-semibold">Usage</span>
              {LEVELS.map((l) => (
                <FilterChip key={l.id} active={filter.level === l.id} onClick={() => setFilter({ ...filter, level: l.id })}>{l.label}</FilterChip>
              ))}
            </div>
            <div role="group" aria-label="Value source" className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-heading text-note font-semibold">Source</span>
              {LAYERS.map((l) => (
                <FilterChip key={l.id} active={filter.layer === l.id} onClick={() => setFilter({ ...filter, layer: l.id })}>{l.label}</FilterChip>
              ))}
            </div>
          </div>
        </div>
        {filtersActive && (
          <p aria-live="polite" className="mb-3 text-note text-gray-600">
            Showing {shownDays.length} of {DAY_COUNT} days, {hh(shownHours[0] ?? 0)}–{hh(shownHours[shownHours.length - 1] ?? 0)}.
            {(filter.level !== 'any' || filter.layer !== 'all') && ` ${matching} of ${shownDays.length * shownHours.length} hours match; the others are dimmed.`}
            {' '}Filters only change the view, never the data or your selection.{' '}
            <button type="button" onClick={() => { setFilter(NO_FILTER); setHourRange(null) }} className="cursor-pointer border-0 bg-transparent p-0 text-note font-semibold text-ink underline underline-offset-2">Clear filters</button>
          </p>
        )}

        <div className="mb-2 flex min-h-5 flex-wrap items-center justify-between gap-x-6 gap-y-1">
          <p className="text-ui font-semibold">
            {hover
              ? (() => {
                  const pv = previewFor(hover.d, hover.h)
                  return `${dayName(hover.d)} ${hh(hover.h)} · ${describeLayers(slotLayers(usage, slotOf(hover.d, hover.h)), slotOf(hover.d, hover.h))}${pv !== null ? ` → ${pv}% (preview)` : ''}`
                })()
              : <span className="text-note font-normal text-gray-600">Click or drag to select hours, then type a value and press Enter (or double-click a cell). Click a day name for all 24. Orange dot = exception, teal bar = range edit.{scope === 'pattern' ? ' Dashed outline = the other days this edit changes.' : ''}</span>}
          </p>
          {autoHours && (autoFrom > 0 || autoTo < 23) && (
            <p className="text-note text-gray-600">
              Hours outside {hh(autoFrom)}–{hh(autoTo)} are hidden (0% on every day).{' '}
              <button type="button" onClick={() => setHourRange([0, 23])} className="cursor-pointer border-0 bg-transparent p-0 text-note font-semibold text-ink underline underline-offset-2">Show all 24 hours</button>
            </p>
          )}
        </div>
        {shownDays.length === 0 || shownHours.length === 0 ? null : (
        <div className="overflow-x-auto rounded-field border border-gray-300">
          <table
            className={`table-fixed border-collapse text-center ${drag.current?.moved ? 'select-none' : ''}`}
            style={{ minWidth: DAY_COLUMN + KIND_COLUMN + shownHours.length * CELL_MIN, width: 'calc(100% + 2px)', margin: -1 }}
            onMouseLeave={() => setHover(null)}
          >
            <caption className="sr-only">Expected usage in percent, one row per day and one column per hour</caption>
            <colgroup>
              <col style={{ width: DAY_COLUMN }} />
              <col style={{ width: KIND_COLUMN }} />
              {shownHours.map((h) => <col key={h} />)}
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className="border border-gray-300 bg-gray-100 px-2 py-1 text-left font-heading text-caption font-semibold text-gray-600">Day</th>
                <th scope="col" className="border border-gray-300 bg-gray-100 px-2 py-1 text-left font-heading text-caption font-semibold text-gray-600">Pattern</th>
                {shownHours.map((h) => (
                  <th key={h} scope="col" className="border border-gray-300 bg-gray-100 p-0">
                    <button
                      type="button"
                      title={`Highlight ${hh(h)} on every day. Click to select it on ${dayName(day)}.`}
                      onMouseEnter={() => setHoverHour(h)}
                      onMouseLeave={() => setHoverHour(null)}
                      onFocus={() => setHoverHour(h)}
                      onBlur={() => setHoverHour(null)}
                      onClick={(e) => { pickHour(h, e.shiftKey); setInput('') }}
                      className={`block w-full cursor-pointer border-0 py-1 font-heading text-caption font-semibold ${hoverHour === h ? 'bg-brand text-ink' : `bg-transparent ${h >= from && h <= to ? 'text-ink' : 'text-gray-600'}`}`}
                    >
                      {String(h).padStart(2, '0')}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shownDays.map((d, index) => (
                <FortnightRow
                  key={d}
                  striped={index % 2 === 1}
                  highlightHour={hoverHour}
                  d={d}
                  hours={shownHours}
                  active={d === day}
                  sel={d === day ? [from, to] : null}
                  scopeHours={scope === 'pattern' && dayKind(d) === kind ? [from, to] : null}
                  kind={dayKind(d)}
                  usage={usage}
                  level={filter.level}
                  layer={filter.layer}
                  previewFor={previewFor}
                  onPick={pickCell}
                  onPickDay={pickDay}
                  onDragStart={startDrag}
                  onDragEnter={dragTo}
                  onHover={(dd, hh2) => setHover({ d: dd, h: hh2 })}
                  editCell={editing ? { d: day, h: from } : null}
                  draft={input}
                  invalid={error !== null}
                  onDraft={setInput}
                  onStartEdit={startEdit}
                  onCommit={apply}
                  onCancelEdit={cancelEdit}
                  onStopEdit={() => setEditing(false)}
                />
              ))}
            </tbody>
          </table>
        </div>
        )}

        <section aria-live="polite" aria-label="Edit selection" className="mt-3 space-y-2 rounded-field border border-gray-300 bg-gray-100 p-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <fieldset className="flex flex-wrap items-center gap-x-4 gap-y-1 text-ui">
              <legend className="sr-only">Apply to</legend>
              <label className="flex items-center gap-2">
                <input type="radio" className="accent-ink" checked={scope === 'selection'} onChange={() => setScope('selection')} />
                <span><b>{dayName(day)}</b>, {hh(from)}{count > 1 ? `–${hh(to)}` : ''} ({count} {count === 1 ? 'slot' : 'slots'})</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" className="accent-ink" checked={scope === 'pattern'} onChange={() => setScope('pattern')} />
                <span>Every <b className="capitalize">{kind}</b> ({daysOfKind(kind).length} days, {daysOfKind(kind).length * count} slots)</span>
              </label>
            </fieldset>
            <input
              aria-label="New value(s), %"
              aria-invalid={error !== null}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && apply()}
              placeholder={count > 1 ? `1 value or ${count}, comma-separated` : 'New value (%)'}
              className={`w-[230px] rounded-field border bg-white px-3 py-0.5 text-ui leading-[22px] placeholder:text-gray-600 ${error ? 'border-2 border-orange-strong' : 'border-gray-600'}`}
            />
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <Button variant="white" size="sm" aria-expanded={pasteOpen} onClick={() => setPasteOpen((o) => !o)}>Paste…</Button>
              <Button variant="outline" size="sm" onClick={undo} disabled={history.length === 0}>Undo (⌘Z)</Button>
              <Button variant="white" size="sm" onClick={() => { void reset(); setHistory([]); setInput('') }}>Reset profile</Button>
              <Button variant="yellow" size="sm" onClick={apply} disabled={!ready || (replacing && !replaceOk)}>Apply</Button>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-note font-semibold text-[#a84a00]">
              {error} Nothing was changed.{' '}
              {check.problem && check.fixedText !== null && (
                <button type="button" onClick={() => setInput(check.fixedText ?? '')} className="cursor-pointer border-0 bg-transparent p-0 text-note font-semibold text-ink underline underline-offset-2">
                  {parsed.length === 1 ? `Use ${check.fixedText}% instead` : `Cap to 0–100: ${check.fixedText}`}
                </button>
              )}
            </p>
          )}

          {pasteOpen && (
            <div className="space-y-2 rounded-md bg-white p-3 text-ui">
              <label htmlFor="paste-values" className="block font-heading font-semibold">Paste values</label>
              <textarea
                id="paste-values"
                rows={3}
                value={pasteText}
                onChange={(e) => { setPasteText(e.target.value); setPasteError(null) }}
                aria-describedby="paste-help"
                aria-invalid={pasteError !== null}
                placeholder="A column or row copied from a spreadsheet"
                className="w-full rounded-field border border-gray-600 bg-white p-2 text-ui"
              />
              <p id="paste-help" className="text-note text-gray-600">
                Separate values with commas, spaces, tabs or new lines. 24 values fill the whole day; fewer start at the first selected hour. You still choose the scope and see the preview before anything changes.
              </p>
              {pasteError && <p role="alert" className="text-caption font-semibold text-[#a84a00]">{pasteError}</p>}
              <div className="flex gap-2">
                <Button variant="yellow" size="sm" disabled={pasteText.trim() === ''} onClick={applyPasted}>Use these values</Button>
                <Button variant="white" size="sm" onClick={() => { setPasteOpen(false); setPasteError(null) }}>Cancel</Button>
              </div>
            </div>
          )}

          {replacing && ready && (
            <label className="flex items-center gap-2 rounded-md bg-brand-tint px-3 py-2 text-ui">
              <input type="checkbox" className="app-checkbox" checked={replaceOk} onChange={(e) => setReplaceOk(e.target.checked)} />
              <span><b>Replace the existing exception:</b> {existing}% → {values[0]}%. Apply stays off until you confirm.</span>
            </label>
          )}

          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-note text-gray-600">
            <p className="text-ui text-ink">
              {ready
                ? <>Preview{scope === 'pattern' ? ` (${daysOfKind(kind).length} days: ${datesOf(kind)} Apr)` : ''}: {slots.map((s, i) => {
                    const cur = effectiveSlot(usage, s)
                    const kept = scope === 'selection' && count > 1 && cur.source === 'exception'
                    return `${hh(from + i)} ${cur.value}${cur.source !== 'pattern' ? ` ${cur.source}` : ''}${kept ? ' kept' : `→${values[i]}`}`
                  }).join(' · ')}{exceptionsInRange.length > 0 ? `. ${exceptionsInRange.length} exception(s) in this range stay unchanged` : ''}{scope === 'pattern' ? '. Range edits and exceptions on those days stay on top' : ''}.</>
                : scope === 'pattern'
                  ? <>{scopeCounts.pattern} of {scopeSlots.length} slots follow the pattern and will change{scopeCounts.range + scopeCounts.exception > 0 ? `; ${scopeCounts.range + scopeCounts.exception} ${scopeCounts.range + scopeCounts.exception === 1 ? 'stays' : 'stay'} on top (${[scopeCounts.exception > 0 && `${scopeCounts.exception} exception`, scopeCounts.range > 0 && `${scopeCounts.range} range edit`].filter(Boolean).join(', ')})` : ''}. Hourly values come from three daily patterns: choose the scope, preview it, then apply.</>
                  : count === 1
                    ? <>Now: {describeLayers(slotLayers(usage, slots[0] ?? 0), slots[0] ?? 0)}. Choose the scope, enter a value, preview it, then apply.</>
                    : <>Now: {[scopeCounts.pattern > 0 && `${scopeCounts.pattern} from the pattern`, scopeCounts.range > 0 && `${scopeCounts.range} range edit`, scopeCounts.exception > 0 && `${scopeCounts.exception} exception`].filter(Boolean).join(' · ')}. Choose the scope, enter values, preview them, then apply.</>}
            </p>
            <span>
              {status === 'saved' && 'Saved in this browser.'}
              {status === 'memory' && 'Browser storage is unavailable, so edits last until you reload.'}
            </span>
          </div>

          {history.length > 0 && (
            <ol aria-label="Changes made, newest first" className="flex flex-wrap gap-x-4 text-note">
              {history.slice().reverse().slice(0, 2).map((entry, i) => (
                <li key={`${history.length - i}-${entry.label}`} className={i === 0 ? 'font-semibold' : 'text-gray-600'}>
                  {i === 0 ? 'Undo reverts only: ' : 'Stays: '}{entry.label}
                </li>
              ))}
              {history.length > 2 && <li className="text-gray-600">and {history.length - 2} earlier {history.length - 2 === 1 ? 'change' : 'changes'}.</li>}
            </ol>
          )}
        </section>
      </Card>

      <Card
        dense
        title={`${dayName(day)} · ${kind[0]?.toUpperCase()}${kind.slice(1)} pattern`}
        action={
          <div className="flex flex-wrap gap-2" aria-label="Legend">
            <Tag label="Pattern" swatch="#6d6d6c" />
            <Tag label="Range edit" swatch="#288184" />
            <Tag label="Exception" swatch="#c75a00" />
            <Tag label="Preview" swatch="#1d1d1d" dashed />
          </div>
        }
      >
        <div className="overflow-x-auto pb-2">
        <div className="grid min-w-[720px] gap-1" style={{ gridTemplateColumns: 'repeat(24, minmax(0, 1fr))' }}>
          {Array.from({ length: 24 }, (_, h) => {
            const slot = slotOf(day, h)
            const cur = effectiveSlot(usage, slot)
            const inSel = h >= from && h <= to
            const pv = inSel && ready && scope === 'selection' ? values[h - from] : undefined
            return (
              <button
                key={h}
                type="button"
                onClick={(e) => pickHour(h, e.shiftKey)}
                aria-pressed={inSel}
                aria-label={`${hh(h)} ${cur.value}% (${cur.source})`}
                className={`flex h-24 flex-col justify-end rounded-sm border text-[11px] transition-colors duration-150 ${inSel ? 'border-ink bg-brand-tint' : 'border-line bg-gray-100'}`}
              >
                <span className="relative flex flex-1 items-end">
                  <span className={`w-full ${SOURCE_BAR[cur.source]}`} style={{ height: `${cur.value}%` }} />
                  {pv !== undefined && <span className="absolute bottom-0 w-full border-2 border-dashed border-ink" style={{ height: `${pv}%` }} />}
                </span>
                <span className="font-semibold">{cur.value}</span>
                <span className="text-gray-600">{h}</span>
              </button>
            )
          })}
        </div>
        </div>
        <p className="mt-1 text-note text-gray-600">Bars are separate hourly values, not a continuous curve.</p>
      </Card>
    
    </div>
  )
}

type RowProps = {
  d: number
  active: boolean
  sel: [number, number] | null
  /** Hours that an "every day of this pattern" edit would change on this row. */
  scopeHours: [number, number] | null
  kind: PatternKind
  usage: UsageState
  hours: number[]
  level: UsageLevel
  layer: MapFilter['layer']
  previewFor: (d: number, h: number) => number | null
  onPick: (d: number, h: number, shift: boolean) => void
  onPickDay: (d: number) => void
  /** Every second row gets a grey fill so neighbouring rows do not run together. */
  striped: boolean
  /** The hour whose column header is hovered or focused: every cell in that column is outlined. */
  highlightHour: number | null
  onDragStart: (d: number, h: number) => void
  onDragEnter: (d: number, h: number) => void
  onHover: (d: number, h: number) => void
  /** The cell that shows a text box while a value is being typed in the table. */
  editCell: { d: number; h: number } | null
  draft: string
  invalid: boolean
  onDraft: (value: string) => void
  onStartEdit: (initial?: string) => void
  onCommit: () => void
  onCancelEdit: () => void
  onStopEdit: () => void
}

/** One day as a table row: day name, pattern, then one cell per hour. */
const FortnightRow = ({ d, hours, level, layer, previewFor, striped, highlightHour, active, sel, scopeHours, kind, usage, onPick, onPickDay, onDragStart, onDragEnter, onHover, editCell, draft, invalid, onDraft, onStartEdit, onCommit, onCancelEdit, onStopEdit }: RowProps) => {
  const labelFill = striped ? 'bg-gray-100' : 'bg-white'
  return (
    <tr>
      <th scope="row" className={`border border-gray-300 p-0 text-left ${labelFill}`}>
        <button
          type="button"
          onClick={() => onPickDay(d)}
          title="Select all 24 hours of this day"
          className={`block w-full cursor-pointer whitespace-nowrap border-0 bg-transparent py-1 pr-2 text-left font-heading text-ui font-semibold text-ink hover:underline ${active ? 'pl-3 shadow-[inset_4px_0_0_var(--color-brand)]' : 'pl-2'}`}
        >
          {dayName(d)}
        </button>
      </th>
      <td className={`border border-gray-300 px-2 text-left text-note text-gray-600 ${labelFill}`}>{`${kind[0]?.toUpperCase() ?? ''}${kind.slice(1)}`}</td>
      {hours.map((h) => {
        const c = effectiveSlot(usage, slotOf(d, h))
        const pv = previewFor(d, h)
        const shown = pv ?? c.value
        const dimmed = !matchesLevel(level, c.value) || !matchesLayer(layer, c.source)
        const inSel = sel !== null && h >= sel[0] && h <= sel[1]
        const inScope = (scopeHours !== null && h >= scopeHours[0] && h <= scopeHours[1]) || (pv !== null && !inSel)
        return (
          <td key={h} className="relative border border-gray-300 p-0">
            <button
              type="button"
              onClick={(e) => onPick(d, h, e.shiftKey)}
              onMouseDown={(e) => { if (e.button === 0 && !e.shiftKey) onDragStart(d, h) }}
              onMouseEnter={() => { onHover(d, h); onDragEnter(d, h) }}
              onFocus={() => onHover(d, h)}
              onDoubleClick={() => { if (!inSel) onPick(d, h, false); onStartEdit() }}
              onKeyDown={(e) => {
                if (e.metaKey || e.ctrlKey || e.altKey) return
                const typed = /^[0-9]$/.test(e.key) ? e.key : undefined
                if (typed === undefined && e.key !== 'Enter' && e.key !== 'F2') return
                e.preventDefault()
                if (!inSel) onPick(d, h, false)
                onStartEdit(typed)
              }}
              aria-label={`${dayName(d)} ${hh(h)} ${c.value}% ${c.source}${pv !== null ? `, preview ${pv}%` : ''}. Type a value and press Enter to change it.`}
              className={`relative block h-[28px] w-full border-0 text-note tabular-nums ${cellStyle(c.source, shown, pv !== null, striped)} ${dimmed ? 'opacity-25' : ''} ${inSel ? 'z-10 ring-2 ring-inset ring-ink' : highlightHour === h ? 'z-10 ring-2 ring-inset ring-brand' : inScope ? 'outline outline-2 -outline-offset-2 outline-dashed outline-ink' : ''}`}
            >
              {shown}
              {c.source === 'range' && <span aria-hidden className="absolute inset-x-1.5 bottom-0.5 h-[3px] rounded-pill bg-teal" />}
              {c.source === 'exception' && <span aria-hidden className="absolute right-1 top-1 size-2 rounded-full bg-orange-strong ring-1 ring-white" />}
            </button>
            {editCell !== null && editCell.d === d && editCell.h === h && (
              <input
                autoFocus
                inputMode="decimal"
                value={draft}
                placeholder={String(c.value)}
                aria-label="New value (%) for the selected hours; Enter applies, Esc cancels"
                aria-invalid={invalid}
                onChange={(e) => onDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') { e.preventDefault(); onCommit() }
                  if (e.key === 'Escape') { e.preventDefault(); onCancelEdit() }
                }}
                onBlur={onStopEdit}
                className={`absolute inset-0 z-20 h-full w-full border-0 bg-white text-center text-note font-semibold tabular-nums text-ink outline-none placeholder:font-normal placeholder:text-gray-600 ${invalid ? 'ring-2 ring-inset ring-orange-strong' : 'ring-2 ring-inset ring-ink'}`}
              />
            )}
          </td>
        )
      })}
    </tr>
  )
}

const FilterChip = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={`h-[26px] cursor-pointer rounded-btn border px-2.5 text-note font-semibold ${active ? 'border-ink bg-brand text-black' : 'border-gray-300 bg-white text-ink hover:bg-gray-100'}`}
  >
    {children}
  </button>
)

const HourSelect = ({ label, value, onChange }: { label: string; value: number; onChange: (hour: number) => void }) => (
  <select
    aria-label={label}
    value={value}
    onChange={(e) => onChange(Number(e.target.value))}
    className="h-[26px] rounded-btn border border-gray-300 bg-white px-1.5 text-note font-semibold text-ink"
  >
    {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{hh(h)}</option>)}
  </select>
)
