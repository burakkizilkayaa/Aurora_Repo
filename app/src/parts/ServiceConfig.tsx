import { useState } from 'react'
import {
  MONTHS, initialServices, isReady, missingPriceMonths, rangeLabel, resetOverride, resolveSetting,
  setAvailability, setOverride, validateSetting, type ServiceId, type ServicesState, type Setting,
} from '../model/services'
import { Badge, Button, Card, Field, Tag } from '../ui'

type Lane = 'available' | Setting
type Selection = { id: ServiceId; lane: Lane; months: number[] }

const LANE_LABEL: Record<Lane, string> = { available: 'Available', capacity: 'Capacity', price: 'Price' }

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
  const [selected, setSelected] = useState<Selection | null>(null)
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
    <div className="grid gap-[30px] lg:grid-cols-[1fr_320px]">
      <section aria-label="Service configuration 2027" className="min-w-0 space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => setState(supplied())}>Load supplied setup (Task 1)</Button>
          <Button variant="white" size="sm" onClick={() => { setState(initialServices()); setSelected(null) }}>Reset to start</Button>
          <span className="text-caption text-gray-600">Click a month. Shift selects a range, Ctrl/⌘ adds months.</span>
        </div>

        <div className="flex flex-wrap items-center gap-2" aria-label="Legend">
          <Tag label="Custom value" swatch="#ffcc00" />
          <Tag label="Default value" swatch="#e5e5e5" />
          <Tag label="Not set" swatch="#c75a00" dashed />
          <Tag label="Service on" swatch="#1d1d1d" />
        </div>

        <Card title="Visitor access" action={<Badge tone="neutral">On all year · required</Badge>}>
          <p className="text-small text-gray-600">Unchanged. Nothing to configure for this service.</p>
        </Card>

        {(Object.keys(state) as ServiceId[]).map((id) => {
          const s = state[id]
          const missing = missingPriceMonths(s)
          return (
            <Card
              key={id}
              title={s.label}
              action={isReady(s)
                ? <Badge tone="success">Ready</Badge>
                : <Badge tone="warning">Needs price: {monthList(missing)}</Badge>}
            >
              <div className="overflow-x-auto pb-2">
                <div className="grid min-w-[700px] grid-cols-[84px_repeat(12,minmax(0,1fr))] gap-1 text-center text-caption">
                  <div />
                  {MONTHS.map((m) => <div key={m} className="font-heading font-semibold text-gray-600">{m}</div>)}
                  {(['available', 'capacity', 'price'] as Lane[]).map((lane) => (
                    <Row key={lane} id={id} lane={lane} s={s} selected={selected} onPick={pick} />
                  ))}
                </div>
              </div>
              <p className="mt-3 text-caption text-gray-600">
                Turning a service off keeps its stored values; they return when it is switched on again.
              </p>
            </Card>
          )
        })}
      </section>

      <aside aria-live="polite" className="h-fit lg:sticky lg:top-[120px]">
        <Card title="Edit selection" raised className="space-y-4">
          {!selected && <p className="text-small text-gray-600">Select one or more months in a row to change them.</p>}
          {selected && (
            <>
              <p className="text-small">
                <b>{state[selected.id].label}</b> · {LANE_LABEL[selected.lane]}
                <br />
                <span className="text-gray-600">Applies to: {monthList(selected.months)}</span>
              </p>
              {selected.lane === 'available' ? (
                <div className="flex gap-2">
                  <Button variant="dark" size="sm" onClick={() => setState(setAvailability(state, selected.id, selected.months, true))}>Turn on</Button>
                  <Button variant="outline" size="sm" onClick={() => setState(setAvailability(state, selected.id, selected.months, false))}>Turn off</Button>
                </div>
              ) : (
                <>
                  <Field
                    label={selected.lane === 'capacity' ? 'Capacity (%)' : 'Price per booking (£)'}
                    inputMode="decimal"
                    value={value}
                    error={error}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && apply()}
                  />
                  <div className="flex flex-col gap-2">
                    <Button variant="yellow" disabled={value === '' || !!error} onClick={apply}>Set for selected months</Button>
                    <Button
                      variant="outline"
                      disabled={customInSelection.length === 0}
                      onClick={() => setState(resetOverride(state, selected.id, selected.lane as Setting, selected.months))}
                    >
                      Reset to default ({customInSelection.length} custom)
                    </Button>
                  </div>
                  <p className="text-caption text-gray-600">
                    Reset removes only this setting for these months. Availability, other settings and other services are untouched.
                  </p>
                </>
              )}
            </>
          )}
        </Card>
      </aside>
    </div>
  )
}

type RowProps = {
  id: ServiceId
  lane: Lane
  s: ServicesState[ServiceId]
  selected: Selection | null
  onPick: (id: ServiceId, lane: Lane, m: number, shift: boolean, meta: boolean) => void
}

const cellStyle = (lane: Lane, on: boolean, custom: boolean, notSet: boolean) => {
  if (lane === 'available') return on ? 'border-ink bg-ink text-white' : 'border-line bg-gray-100 text-gray-600'
  if (notSet) return 'border-dashed border-orange-strong bg-white font-semibold text-[#a84a00]'
  if (!on) return custom ? 'border-gray-600 bg-white font-semibold text-gray-600' : 'border-line bg-white text-gray-600'
  if (custom) return 'border-ink bg-brand-tint font-semibold text-ink'
  return 'border-line bg-gray-100 text-gray-600'
}

const Row = ({ id, lane, s, selected, onPick }: RowProps) => (
  <>
    <div className="self-center text-left font-heading font-semibold text-gray-600">{LANE_LABEL[lane]}</div>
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
        <button
          key={month}
          type="button"
          aria-pressed={isSel}
          aria-label={`${s.label} ${lane} ${month}: ${text}${custom ? ', custom' : ''}${dim ? ', service off' : ''}`}
          onClick={(e) => onPick(id, lane, m, e.shiftKey, e.metaKey || e.ctrlKey)}
          className={`rounded-sm border px-0.5 py-2 transition-colors duration-150 ${cellStyle(lane, on, custom, text === 'Not set')} ${isSel ? 'ring-2 ring-ink ring-offset-2' : ''}`}
        >
          {text}
        </button>
      )
    })}
  </>
)
