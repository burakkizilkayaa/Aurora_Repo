import { useState } from 'react'
import {
  initialServices, resetOverride, resolveSetting, setAvailability, setOverride, validateSetting,
  type ServiceId, type ServicesState, type Setting,
} from '../model/services'
import { Badge, Button, Card, Field, Tag } from '../ui'
import { ServiceCard } from './ServiceCard'
import { monthList, range, type Selection } from './serviceUtils'

const LANE_LABEL: Record<Setting, string> = { capacity: 'Capacity', price: 'Price' }

const supplied = (): ServicesState => {
  let s = initialServices()
  s = setAvailability(s, 'desk', range(0, 11), false)
  s = setAvailability(s, 'desk', range(2, 9), true)
  s = setOverride(s, 'desk', 'capacity', range(5, 7), 60)
  s = setOverride(s, 'desk', 'price', range(6, 9), 12)
  s = setAvailability(s, 'event', range(3, 8), true)
  return setOverride(s, 'event', 'price', range(3, 8), 40)
}

export const ServiceConfig = () => {
  const [state, setState] = useState(initialServices)
  const [selected, setSelected] = useState<Selection | null>(null)
  const [value, setValue] = useState('')
  const [anchor, setAnchor] = useState(0)

  const pick = (id: ServiceId, lane: Setting, m: number, shift: boolean, meta: boolean) => {
    const same = selected && selected.id === id && selected.lane === lane
    let months = [m]
    if (same && shift) months = range(Math.min(anchor, m), Math.max(anchor, m))
    else if (same && meta) months = selected.months.includes(m) ? selected.months.filter((x) => x !== m) : [...selected.months, m]
    if (!(same && shift)) setAnchor(m)
    setSelected({ id, lane, months: months.sort((a, b) => a - b) })
    setValue('')
  }

  const error = selected && value !== '' ? validateSetting(selected.lane, Number(value)) : null

  const apply = () => {
    if (!selected || value === '' || error) return
    setState(setOverride(state, selected.id, selected.lane, selected.months, Number(value)))
    setValue('')
  }

  const customInSelection = selected
    ? selected.months.filter((m) => resolveSetting(state[selected.id], selected.lane, m).source === 'custom')
    : []

  return (
    <div className="grid gap-[30px] lg:grid-cols-[1fr_320px]">
      <section aria-label="Service configuration 2027" className="min-w-0 space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => setState(supplied())}>Load supplied setup (Task 1)</Button>
          <Button variant="white" size="sm" onClick={() => { setState(initialServices()); setSelected(null) }}>Reset to start</Button>
          <span className="text-caption text-gray-600">
            Flip a switch or type in a field to change one month. Shift-click a switch for a range; Shift or Ctrl/⌘ in a field selects several months for the panel.
          </span>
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

        {(Object.keys(state) as ServiceId[]).map((id) => (
          <ServiceCard
            key={id}
            id={id}
            service={state[id]}
            selected={selected}
            onPick={pick}
            onToggle={(sid, months, on) => setState((s) => setAvailability(s, sid, months, on))}
            onCommit={(sid, setting, month, v) => setState((s) => setOverride(s, sid, setting, [month], v))}
          />
        ))}
      </section>

      <aside aria-live="polite" className="h-fit lg:sticky lg:top-[120px]">
        <Card title="Edit selection" raised className="space-y-4">
          {!selected && <p className="text-small text-gray-600">Select one or more months in a capacity or price row to set a value for all of them, or to reset them to the default.</p>}
          {selected && (
            <>
              <p className="text-small">
                <b>{state[selected.id].label}</b> · {LANE_LABEL[selected.lane]}
                <br />
                <span className="text-gray-600">Applies to: {monthList(selected.months)}</span>
              </p>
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
                  onClick={() => setState(resetOverride(state, selected.id, selected.lane, selected.months))}
                >
                  Reset to default ({customInSelection.length} custom)
                </Button>
              </div>
              <p className="text-caption text-gray-600">
                Reset removes only this setting for these months. Availability, other settings and other services are untouched.
              </p>
            </>
          )}
        </Card>
      </aside>
    </div>
  )
}
