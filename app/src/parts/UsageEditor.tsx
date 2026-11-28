import { useEffect, useState } from 'react'
import {
  DAY_COUNT, applyRangeEdit, dayDate, dayKind, daysOfKind, effectiveSlot, formatSlot,
  setException, setPatternValue, slotOf, validateValue, type PatternKind, type SlotSource, type UsageState,
} from '../model/usage'
import { Button, Card, Field, Tag } from '../ui'
import type { UsageStore } from './useUsageStore'

type Scope = 'selection' | 'pattern'
type Entry = { label: string; prev: UsageState }

const KINDS: PatternKind[] = ['weekday', 'weekend', 'holiday']
const dayName = (d: number) => dayDate(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
const hh = (h: number) => `${String(h).padStart(2, '0')}:00`
const datesOf = (kind: PatternKind) => daysOfKind(kind).map((d) => dayDate(d).getUTCDate()).join(', ')

/** One neutral ramp (light to dark grey) so range and exception marks stay distinct. */
const shade = (v: number) => `hsl(0 0% ${97 - v * 0.62}%)`

const SOURCE_BAR: Record<SlotSource, string> = {
  pattern: 'bg-gray-600',
  range: 'bg-teal',
  exception: 'bg-orange-strong',
}

export const UsageEditor = ({ store }: { store: UsageStore }) => {
  const { usage, setUsage, status, reset } = store
  const [history, setHistory] = useState<Entry[]>([])
  const [day, setDay] = useState(8)
  const [hours, setHours] = useState<[number, number]>([9, 15])
  const [scope, setScope] = useState<Scope>('selection')
  const [input, setInput] = useState('')
  const [replaceOk, setReplaceOk] = useState(false)

  const from = Math.min(...hours)
  const to = Math.max(...hours)
  const count = to - from + 1
  const kind = dayKind(day)
  const slots = Array.from({ length: count }, (_, i) => slotOf(day, from + i))

  const parsed = input.split(',').map((s) => s.trim()).filter(Boolean).map(Number)
  const values = parsed.length === 1 ? new Array<number>(count).fill(parsed[0] ?? 0) : parsed
  const invalid = parsed.map(validateValue).find(Boolean) ?? null
  const lengthError = parsed.length > 1 && parsed.length !== count ? `Enter 1 value or exactly ${count} values (got ${parsed.length}).` : null
  const error = input.trim() === '' ? null : invalid ?? lengthError
  const ready = input.trim() !== '' && !error && values.length === count

  const existing = count === 1 ? usage.exceptions[slots[0] ?? -1] : undefined
  const replacing = scope === 'selection' && count === 1 && existing !== undefined
  const exceptionsInRange = scope === 'selection' && count > 1 ? slots.filter((s) => usage.exceptions[s] !== undefined) : []

  const commit = (label: string, next: UsageState) => {
    setHistory((h) => [...h, { label, prev: usage }])
    setUsage(next)
    setInput('')
    setReplaceOk(false)
  }

  const apply = () => {
    if (!ready || (replacing && !replaceOk)) return
    if (scope === 'pattern') {
      let next = usage
      values.forEach((v, i) => { next = setPatternValue(next, kind, from + i, v) })
      commit(`${kind} pattern ${hh(from)}–${hh(to + 1)}`, next)
    } else if (count === 1) {
      commit(`single slot ${formatSlot(slots[0] ?? 0)}`, setException(usage, slots[0] ?? 0, values[0] ?? 0))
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
  const pickCell = (d: number, h: number, shift: boolean) => {
    if (d !== day) { setDay(d); setHours([h, h]) } else pickHour(h, shift)
    setInput('')
  }

  return (
    <div className="grid gap-[30px] xl:grid-cols-[1fr_340px]">
      <div className="min-w-0 space-y-5">
        <Card title="Daily patterns and assigned days">
          <div className="grid gap-3 md:grid-cols-3" aria-label="Daily patterns">
            {KINDS.map((k) => (
              <div key={k} className={`rounded-md border-2 p-3 ${k === kind ? 'border-brand bg-brand-vanilla' : 'border-line'}`}>
                <div className="flex items-baseline justify-between font-heading text-small">
                  <span className="font-semibold capitalize">{k}</span>
                  <span className="text-note text-gray-600">{daysOfKind(k).length} days</span>
                </div>
                <div className="my-2 flex h-10 items-end gap-px" aria-hidden>
                  {usage.patterns[k].map((v, h) => <div key={h} className="flex-1 bg-gray-400" style={{ height: `${Math.max(v, 2)}%` }} />)}
                </div>
                <p className="text-note text-gray-600">{datesOf(k)} Apr</p>
              </div>
            ))}
          </div>
        </Card>

        <Card title="5–18 April 2027 (UTC), hourly">
          <p className="mb-3 text-note text-gray-600">
            Click a cell to select an hour, Shift+click to extend. Dot = exception, bar at the bottom = range edit.
          </p>
          <div className="overflow-x-auto">
            <div className="grid min-w-[680px] gap-px" style={{ gridTemplateColumns: '92px repeat(24, 1fr)' }}>
              <div />
              {Array.from({ length: 24 }, (_, h) => <div key={h} className="text-center text-[11px] text-gray-600">{h % 3 === 0 ? h : ''}</div>)}
              {Array.from({ length: DAY_COUNT }, (_, d) => (
                <FortnightRow key={d} d={d} active={d === day} sel={d === day ? [from, to] : null} usage={usage} onPick={pickCell} />
              ))}
            </div>
          </div>
        </Card>

        <Card title={`${dayName(day)} · ${kind[0]?.toUpperCase()}${kind.slice(1)} pattern`}>
          <div className="mb-3 flex flex-wrap gap-2" aria-label="Legend">
            <Tag label="Pattern" swatch="#6d6d6c" />
            <Tag label="Range edit" swatch="#288184" />
            <Tag label="Exception" swatch="#c75a00" />
            <Tag label="Preview" swatch="#1d1d1d" dashed />
          </div>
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
                  className={`flex h-36 flex-col justify-end rounded-sm border text-[11px] transition-colors duration-150 ${inSel ? 'border-ink bg-brand-tint' : 'border-line bg-gray-100'}`}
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
          <p className="mt-3 text-note text-gray-600">Bars are separate hourly values, not a continuous curve.</p>
        </Card>
      </div>

      <aside aria-live="polite" className="h-fit xl:sticky xl:top-[120px]">
        <Card
          title="Edit"
          raised
          className="space-y-4"
          action={<Button variant="white" size="sm" disabled title="Prepared datasets could be pasted or imported here (not designed in this exercise)">Paste / import…</Button>}
        >
          <fieldset className="space-y-2 text-ui">
            <legend className="mb-1 font-heading text-caption font-semibold">Apply to</legend>
            <label className="flex gap-2">
              <input type="radio" className="mt-1.5 accent-ink" checked={scope === 'selection'} onChange={() => setScope('selection')} />
              <span>Only {dayName(day)}, {hh(from)}{count > 1 ? `–${hh(to)} (${count} slots)` : ' (1 slot)'}</span>
            </label>
            <label className="flex gap-2">
              <input type="radio" className="mt-1.5 accent-ink" checked={scope === 'pattern'} onChange={() => setScope('pattern')} />
              <span>Every <b className="capitalize">{kind}</b> ({daysOfKind(kind).length} days) at these hours</span>
            </label>
          </fieldset>

          <Field
            label="New value(s), %"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && apply()}
            placeholder={count > 1 ? `one value or ${count} comma-separated` : 'e.g. 65'}
            error={error ? `${error} Nothing was changed.` : null}
          />

          {ready && (
            <div className="rounded-md bg-gray-100 p-3 text-caption">
              <p className="mb-2 font-heading font-semibold">
                Preview{scope === 'pattern' ? `: changes ${daysOfKind(kind).length} days (${datesOf(kind)} Apr)` : ''}
              </p>
              <table className="w-full">
                <tbody>
                  {slots.map((s, i) => {
                    const cur = effectiveSlot(usage, s)
                    const kept = scope === 'selection' && count > 1 && cur.source === 'exception'
                    return (
                      <tr key={s}>
                        <td className="py-0.5">{hh(from + i)}</td>
                        <td>{cur.value}%</td>
                        <td aria-hidden>→</td>
                        <td className="font-semibold">{kept ? `${cur.value}% (exception kept)` : `${values[i]}%`}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {exceptionsInRange.length > 0 && <p className="mt-2 font-semibold">{exceptionsInRange.length} exception(s) in this range stay unchanged.</p>}
              {scope === 'pattern' && <p className="mt-2 text-gray-600">Range edits and exceptions on those days stay on top.</p>}
            </div>
          )}

          {replacing && ready && (
            <label className="flex gap-2 rounded-md bg-brand-tint p-3 text-ui">
              <input type="checkbox" className="mt-1.5 accent-ink" checked={replaceOk} onChange={(e) => setReplaceOk(e.target.checked)} />
              <span>Replace existing exception ({existing}%) with {values[0]}%</span>
            </label>
          )}

          <div className="flex flex-col gap-2">
            <Button variant="yellow" onClick={apply} disabled={!ready || (replacing && !replaceOk)}>
              {scope === 'pattern' ? 'Update pattern' : count === 1 ? 'Set for this slot only' : 'Apply to range'}
            </Button>
            <Button variant="outline" onClick={undo} disabled={history.length === 0}>
              Undo last change{history.length > 0 ? `: ${history[history.length - 1]?.label}` : ''} (⌘Z)
            </Button>
            <Button variant="white" size="sm" onClick={() => { void reset(); setHistory([]); setInput('') }}>Reset profile</Button>
            <span className="text-note text-gray-600">
              {status === 'saved' && 'Edits are saved in this browser (IndexedDB).'}
              {status === 'memory' && 'Browser storage is unavailable, so edits last until you reload.'}
            </span>
          </div>
        </Card>
      </aside>
    </div>
  )
}

type RowProps = { d: number; active: boolean; sel: [number, number] | null; usage: UsageState; onPick: (d: number, h: number, shift: boolean) => void }

const FortnightRow = ({ d, active, sel, usage, onPick }: RowProps) => (
  <>
    <button
      type="button"
      className={`pr-2 text-left text-caption ${active ? 'font-semibold text-ink' : 'text-gray-600'}`}
      onClick={() => onPick(d, 0, false)}
    >
      {dayName(d)}
    </button>
    {Array.from({ length: 24 }, (_, h) => {
      const c = effectiveSlot(usage, slotOf(d, h))
      const inSel = sel !== null && h >= sel[0] && h <= sel[1]
      return (
        <button
          key={h}
          type="button"
          onClick={(e) => onPick(d, h, e.shiftKey)}
          aria-label={`${dayName(d)} ${hh(h)} ${c.value}% ${c.source}`}
          className={`relative h-6 ${inSel ? 'ring-2 ring-inset ring-brand outline outline-1 -outline-offset-1 outline-ink' : ''}`}
          style={{ background: shade(c.value) }}
        >
          {c.source === 'range' && <span aria-hidden className="absolute inset-x-0 bottom-0 h-[5px] border-y border-white bg-teal" />}
          {c.source === 'exception' && <span aria-hidden className="absolute left-1/2 top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-strong ring-2 ring-white" />}
        </button>
      )
    })}
  </>
)
