import { useState } from 'react'
import {
  MONTHS, initialServices, isReady, missingPriceMonths, rangeLabel, resetOverride, resolveSetting,
  setAvailability, setOverride, validateSetting, type ServiceId, type ServicesState, type Setting,
} from '../model/services'

type Lane = 'available' | Setting
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)

const supplied = (): ServicesState => {
  let s = initialServices()
  s = setAvailability(s, 'desk', range(0, 11), false)
  s = setAvailability(s, 'desk', range(2, 9), true)
  s = setOverride(s, 'desk', 'capacity', range(5, 7), 60)
  s = setOverride(s, 'desk', 'price', range(6, 9), 12)
  s = setAvailability(s, 'event', range(3, 8), true)
  return setOverride(s, 'event', 'price', range(3, 8), 40)
}

const monthList = (months: number[]) => {
  const groups: number[][] = []
  months.forEach((m) => {
    const last = groups[groups.length - 1]
    if (last && m === (last[last.length - 1] ?? -2) + 1) last.push(m)
    else groups.push([m])
  })
  return groups.map((g) => rangeLabel(g[0] ?? 0, g[g.length - 1] ?? 0)).join(', ')
}

const fmt = (setting: Setting, v: number | null) => (v === null ? 'Not set' : setting === 'price' ? `£${v}` : `${v}%`)

export const ServiceConfig = () => {
  const [state, setState] = useState(initialServices)
  const [selected, setSelected] = useState<{ id: ServiceId; lane: Lane; months: number[] } | null>(null)
  const [value, setValue] = useState('')
  const [anchor, setAnchor] = useState(0)

  const pick = (id: ServiceId, lane: Lane, m: number, shift: boolean, meta: boolean) => {
    const same = selected && selected.id === id && selected.lane === lane
    let months = [m]
    if (same && shift) months = range(Math.min(anchor, m), Math.max(anchor, m))
    else if (same && meta) months = selected.months.includes(m) ? selected.months.filter((x) => x !== m) : [...selected.months, m]
    if (!(same && shift)) setAnchor(m)
    setSelected({ id, lane, months: months.sort((a, b) => a - b) })
    setValue('')
  }

  const error = selected && selected.lane !== 'available' && value !== ''
    ? validateSetting(selected.lane, Number(value)) : null

  const apply = () => {
    if (!selected || selected.lane === 'available' || value === '' || error) return
    setState(setOverride(state, selected.id, selected.lane, selected.months, Number(value)))
    setValue('')
  }

  const customInSelection = selected && selected.lane !== 'available'
    ? selected.months.filter((m) => resolveSetting(state[selected.id], selected.lane as Setting, m).source === 'custom')
    : []

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
      <section aria-label="Service configuration 2027" className="space-y-4">
        <div className="flex items-center gap-2">
          <button className="rounded border bg-white px-3 py-1.5 text-sm" onClick={() => setState(supplied())}>
            Load supplied setup (Task 1)
          </button>
          <button className="rounded border bg-white px-3 py-1.5 text-sm" onClick={() => { setState(initialServices()); setSelected(null) }}>
            Reset to start
          </button>
          <span className="text-xs text-slate-500">Click a month; Shift = range, Ctrl/⌘ = add months.</span>
        </div>

        <div className="rounded-lg border bg-white p-3">
          <div className="font-semibold">Visitor access</div>
          <div className="text-sm text-slate-600">On all year · required · nothing to change here (unchanged).</div>
        </div>

        {(Object.keys(state) as ServiceId[]).map((id) => {
          const s = state[id]
          const missing = missingPriceMonths(s)
          return (
            <div key={id} className="rounded-lg border bg-white p-3">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-semibold">{s.label}</h3>
                {isReady(s)
                  ? <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs text-emerald-800">Ready</span>
                  : <span className="rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-900">Needs price: {monthList(missing)}</span>}
              </div>
              <div className="grid grid-cols-[90px_repeat(12,1fr)] gap-1 text-center text-xs">
                <div />
                {MONTHS.map((m) => <div key={m} className="text-slate-500">{m}</div>)}
                {(['available', 'capacity', 'price'] as Lane[]).map((lane) => (
                  <Row key={lane} id={id} lane={lane} s={s} selected={selected} onPick={pick} />
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-500">
                <span className="mr-3">▮ Custom</span><span className="mr-3 text-slate-400">▯ Default</span>
                Off keeps stored values; they come back when switched on.
              </p>
            </div>
          )
        })}
      </section>

      <aside className="h-fit space-y-3 rounded-lg border bg-white p-3" aria-live="polite">
        <h3 className="font-semibold">Edit selection</h3>
        {!selected && <p className="text-sm text-slate-500">Select months in a row to change them.</p>}
        {selected && (
          <>
            <p className="text-sm">
              <b>{state[selected.id].label}</b> · {selected.lane === 'available' ? 'Availability' : selected.lane}
              <br />Applies to: {monthList(selected.months)}
            </p>
            {selected.lane === 'available' ? (
              <div className="flex gap-2">
                <button className="rounded bg-slate-800 px-3 py-1.5 text-sm text-white" onClick={() => setState(setAvailability(state, selected.id, selected.months, true))}>Turn on</button>
                <button className="rounded border px-3 py-1.5 text-sm" onClick={() => setState(setAvailability(state, selected.id, selected.months, false))}>Turn off</button>
              </div>
            ) : (
              <>
                <label className="block text-sm">
                  {selected.lane === 'capacity' ? 'Capacity (%)' : 'Price per booking (£)'}
                  <input className="mt-1 w-full rounded border px-2 py-1" inputMode="decimal" value={value} aria-invalid={!!error}
                    onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && apply()} />
                </label>
                {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
                <button className="rounded bg-slate-800 px-3 py-1.5 text-sm text-white disabled:opacity-40" disabled={value === '' || !!error} onClick={apply}>
                  Set for selected months
                </button>
                <button className="block rounded border px-3 py-1.5 text-sm disabled:opacity-40" disabled={customInSelection.length === 0}
                  onClick={() => setState(resetOverride(state, selected.id, selected.lane as Setting, selected.months))}>
                  Reset to default ({customInSelection.length} custom)
                </button>
                <p className="text-xs text-slate-500">
                  Reset removes only this setting for these months. Availability, other settings and other services are untouched.
                </p>
              </>
            )}
          </>
        )}
      </aside>
    </div>
  )
}

type RowProps = {
  id: ServiceId; lane: Lane; s: ServicesState[ServiceId]
  selected: { id: ServiceId; lane: Lane; months: number[] } | null
  onPick: (id: ServiceId, lane: Lane, m: number, shift: boolean, meta: boolean) => void
}

const Row = ({ id, lane, s, selected, onPick }: RowProps) => (
  <>
    <div className="self-center text-left text-slate-600">{lane === 'available' ? 'Available' : lane === 'capacity' ? 'Capacity' : 'Price'}</div>
    {MONTHS.map((month, m) => {
      const isSel = selected?.id === id && selected.lane === lane && selected.months.includes(m)
      const on = s.available[m]
      let text = on ? 'On' : 'Off'
      let custom = false
      if (lane !== 'available') {
        const r = resolveSetting(s, lane, m)
        text = fmt(lane, r.value)
        custom = r.source === 'custom'
      }
      const dim = lane !== 'available' && !on
      return (
        <button key={month} aria-pressed={isSel} aria-label={`${s.label} ${lane} ${month}: ${text}${custom ? ', custom' : ''}${dim ? ', service off' : ''}`}
          onClick={(e) => onPick(id, lane, m, e.shiftKey, e.metaKey || e.ctrlKey)}
          className={`rounded border px-0.5 py-1.5 ${isSel ? 'ring-2 ring-blue-600' : ''} ${custom ? 'border-blue-700 bg-blue-100 font-semibold' : 'bg-slate-50 text-slate-500'} ${dim ? 'opacity-40' : ''} ${text === 'Not set' ? 'border-dashed text-amber-800' : ''}`}>
          {text}
        </button>
      )
    })}
  </>
)
