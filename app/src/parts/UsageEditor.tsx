import { useEffect, useState } from 'react'
import {
  DAY_COUNT, applyRangeEdit, dayDate, dayKind, daysOfKind, effectiveSlot, formatSlot, initialUsage,
  setException, setPatternValue, slotOf, validateValue, type PatternKind, type UsageState,
} from '../model/usage'

type Scope = 'selection' | 'pattern'
type Entry = { label: string; prev: UsageState }

const KINDS: PatternKind[] = ['weekday', 'weekend', 'holiday']
const dayName = (d: number) => dayDate(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
const hh = (h: number) => `${String(h).padStart(2, '0')}:00`
const shade = (v: number) => `hsl(215 70% ${96 - v * 0.55}%)`

export const UsageEditor = () => {
  const [usage, setUsage] = useState(initialUsage)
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
    <div className="grid gap-4 xl:grid-cols-[1fr_330px]">
      <div className="space-y-4">
        <section className="rounded-lg border bg-white p-3" aria-label="Daily patterns">
          <h3 className="mb-2 font-semibold">Daily patterns and assigned days</h3>
          <div className="grid gap-2 md:grid-cols-3">
            {KINDS.map((k) => (
              <div key={k} className={`rounded border p-2 ${k === kind ? 'border-blue-600 bg-blue-50' : ''}`}>
                <div className="flex justify-between text-sm font-medium"><span className="capitalize">{k}</span><span className="text-xs text-slate-500">{daysOfKind(k).length} days</span></div>
                <div className="my-1 flex h-8 items-end gap-px" aria-hidden>
                  {usage.patterns[k].map((v, h) => <div key={h} className="flex-1 bg-slate-500" style={{ height: `${Math.max(v, 2)}%` }} />)}
                </div>
                <div className="text-xs text-slate-600">{daysOfKind(k).map((d) => dayDate(d).getUTCDate()).join(', ')} Apr</div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border bg-white p-3" aria-label="Fortnight overview">
          <h3 className="mb-1 font-semibold">5–18 April 2027 (UTC), hourly</h3>
          <p className="mb-2 text-xs text-slate-500">Click a cell to select an hour, Shift+click to extend. ● exception · ▬ range edit.</p>
          <div className="overflow-x-auto">
            <div className="grid min-w-[640px] gap-px" style={{ gridTemplateColumns: '86px repeat(24, 1fr)' }}>
              <div />
              {Array.from({ length: 24 }, (_, h) => <div key={h} className="text-center text-[10px] text-slate-500">{h % 3 === 0 ? h : ''}</div>)}
              {Array.from({ length: DAY_COUNT }, (_, d) => (
                <FortnightRow key={d} d={d} active={d === day} sel={d === day ? [from, to] : null} usage={usage} onPick={pickCell} />
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-lg border bg-white p-3" aria-label="Day detail">
          <h3 className="mb-2 font-semibold">{dayName(day)} · <span className="capitalize">{kind}</span> pattern</h3>
          <div className="grid grid-cols-12 gap-1 md:grid-cols-24" style={{ gridTemplateColumns: 'repeat(24, minmax(0, 1fr))' }}>
            {Array.from({ length: 24 }, (_, h) => {
              const slot = slotOf(day, h)
              const cur = effectiveSlot(usage, slot)
              const inSel = h >= from && h <= to
              const pv = inSel && ready && scope === 'selection' ? values[h - from] : undefined
              return (
                <button key={h} onClick={(e) => pickHour(h, e.shiftKey)} aria-pressed={inSel}
                  aria-label={`${hh(h)} ${cur.value}% (${cur.source})`}
                  className={`flex h-32 flex-col justify-end rounded border text-[10px] ${inSel ? 'border-blue-600 bg-blue-50' : 'bg-slate-50'}`}>
                  <span className="relative flex flex-1 items-end">
                    <span className={`w-full ${cur.source === 'exception' ? 'bg-amber-500' : cur.source === 'range' ? 'bg-emerald-600' : 'bg-slate-500'}`} style={{ height: `${cur.value}%` }} />
                    {pv !== undefined && <span className="absolute bottom-0 w-full border-2 border-dashed border-blue-700" style={{ height: `${pv}%` }} />}
                  </span>
                  <span className="font-medium">{cur.value}</span>
                  <span className="text-slate-500">{h}</span>
                </button>
              )
            })}
          </div>
          <p className="mt-2 text-xs text-slate-500">Bars are separate hourly values, not a continuous curve. Grey = pattern · green = range edit · amber = exception · dashed = preview.</p>
        </section>
      </div>

      <aside className="h-fit space-y-3 rounded-lg border bg-white p-3" aria-live="polite">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Edit</h3>
          <button className="rounded border px-2 py-1 text-xs text-slate-500" disabled title="Prepared datasets could be pasted or imported here (not designed in this exercise)">Paste / import…</button>
        </div>
        <fieldset className="space-y-1 text-sm">
          <legend className="text-xs text-slate-500">Apply to</legend>
          <label className="block"><input type="radio" checked={scope === 'selection'} onChange={() => setScope('selection')} /> Only {dayName(day)}, {hh(from)}{count > 1 ? `–${hh(to)} (${count} slots)` : ' (1 slot)'}</label>
          <label className="block"><input type="radio" checked={scope === 'pattern'} onChange={() => setScope('pattern')} /> Every <b className="capitalize">{kind}</b> ({daysOfKind(kind).length} days) at these hours</label>
        </fieldset>
        <label className="block text-sm">
          New value(s), %
          <input className="mt-1 w-full rounded border px-2 py-1" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && apply()}
            placeholder={count > 1 ? `one value or ${count} comma-separated` : 'e.g. 65'} aria-invalid={!!error} />
        </label>
        {error && <p role="alert" className="text-sm text-red-700">{error} Nothing was changed.</p>}

        {ready && (
          <div className="text-xs">
            <p className="mb-1 font-medium">Preview{scope === 'pattern' ? `: changes ${daysOfKind(kind).length} days (${daysOfKind(kind).map((d) => dayDate(d).getUTCDate()).join(', ')} Apr)` : ''}</p>
            <table className="w-full"><tbody>
              {slots.map((s, i) => {
                const cur = effectiveSlot(usage, s)
                const kept = scope === 'selection' && count > 1 && cur.source === 'exception'
                return <tr key={s}><td>{hh(from + i)}</td><td>{cur.value}%</td><td>→</td><td className="font-semibold">{kept ? `${cur.value}% (exception kept)` : `${values[i]}%`}</td></tr>
              })}
            </tbody></table>
            {exceptionsInRange.length > 0 && <p className="mt-1 text-amber-800">{exceptionsInRange.length} exception(s) in this range stay unchanged.</p>}
            {scope === 'pattern' && <p className="mt-1 text-slate-500">Range edits and exceptions on those days stay on top.</p>}
          </div>
        )}
        {replacing && ready && (
          <label className="block rounded bg-amber-50 p-2 text-sm text-amber-900">
            <input type="checkbox" checked={replaceOk} onChange={(e) => setReplaceOk(e.target.checked)} /> Replace existing exception ({existing}%) with {values[0]}%
          </label>
        )}
        <button className="w-full rounded bg-slate-800 px-3 py-2 text-sm text-white disabled:opacity-40" onClick={apply} disabled={!ready || (replacing && !replaceOk)}>
          {scope === 'pattern' ? 'Update pattern' : count === 1 ? 'Set for this slot only' : 'Apply to range'}
        </button>
        <button className="w-full rounded border px-3 py-2 text-sm disabled:opacity-40" onClick={undo} disabled={history.length === 0}>
          Undo last change{history.length > 0 ? `: ${history[history.length - 1]?.label}` : ''} (⌘Z)
        </button>
        <button className="w-full rounded border px-3 py-1.5 text-xs" onClick={() => { setUsage(initialUsage()); setHistory([]); setInput('') }}>Reset profile</button>
      </aside>
    </div>
  )
}

type RowProps = { d: number; active: boolean; sel: [number, number] | null; usage: UsageState; onPick: (d: number, h: number, shift: boolean) => void }

const FortnightRow = ({ d, active, sel, usage, onPick }: RowProps) => (
  <>
    <button className={`text-left text-xs ${active ? 'font-semibold text-blue-700' : ''}`} onClick={() => onPick(d, 0, false)}>{dayName(d)}</button>
    {Array.from({ length: 24 }, (_, h) => {
      const c = effectiveSlot(usage, slotOf(d, h))
      const inSel = sel !== null && h >= sel[0] && h <= sel[1]
      return (
        <button key={h} onClick={(e) => onPick(d, h, e.shiftKey)} aria-label={`${dayName(d)} ${hh(h)} ${c.value}% ${c.source}`}
          className={`h-5 text-[8px] leading-none ${inSel ? 'ring-2 ring-inset ring-blue-700' : ''} ${c.source === 'range' ? 'border-b-2 border-emerald-600' : ''}`}
          style={{ background: shade(c.value) }}>
          {c.source === 'exception' ? '●' : ''}
        </button>
      )
    })}
  </>
)
