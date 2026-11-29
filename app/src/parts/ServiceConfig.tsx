import { useState, type Dispatch, type SetStateAction } from 'react'
import {
  resetOverride, resolveSetting, setAvailability, setOverride, validateSetting,
  type ServiceId, type ServicesState, type Setting,
} from '../model/services'
import { Badge, Button, SegmentedControl } from '../ui'
import { ServiceCard, serviceCardId } from './ServiceCard'
import { formatPrice, monthList, raisePrices, range, type Selection, type TapMode } from './serviceUtils'

const LANE_LABEL: Record<Setting, string> = { capacity: 'Capacity', price: 'Price' }

export type ServiceConfigProps = {
  state: ServicesState
  setState: Dispatch<SetStateAction<ServicesState>>
}

export const ServiceConfig = ({ state, setState }: ServiceConfigProps) => {
  const [undo, setUndo] = useState<{ id: ServiceId; before: ServicesState; after: ServicesState; message: string } | null>(null)
  const [raise, setRaise] = useState(false)
  const [openId, setOpenId] = useState<ServiceId>('desk')
  const [selected, setSelected] = useState<Selection | null>(null)
  const [value, setValue] = useState('')
  const [tapMode, setTapMode] = useState<TapMode>('one')
  const [anchor, setAnchor] = useState<{ id: ServiceId; lane: Setting; month: number } | null>(null)

  /** Plain click or focus on a field that is not selected clears the selection; Shift and Ctrl/⌘ build one. */
  const pick = (id: ServiceId, lane: Setting, m: number, shift: boolean, meta: boolean) => {
    const same = selected !== null && selected.id === id && selected.lane === lane
    const from = anchor && anchor.id === id && anchor.lane === lane ? anchor.month : null
    if (!shift && !meta) {
      setAnchor({ id, lane, month: m })
      if (!(same && selected.months.includes(m))) { setSelected(null); setValue('') }
      return
    }
    let months = [m]
    if (shift && from !== null) months = range(Math.min(from, m), Math.max(from, m))
    else if (meta) {
      const base = same ? selected.months : from !== null ? [from] : []
      months = base.includes(m) ? base.filter((x) => x !== m) : [...base, m]
    }
    if (!shift) setAnchor({ id, lane, month: m })
    setSelected(months.length ? { id, lane, months: months.sort((x, y) => x - y) } : null)
    setValue('')
  }

  const dragSelect = (id: ServiceId, lane: Setting, from: number, to: number) => {
    setAnchor({ id, lane, month: from })
    setSelected({ id, lane, months: range(Math.min(from, to), Math.max(from, to)) })
    setValue('')
  }

  // Once the panel has rendered for the dragged months, let the user type the value straight away.
  const focusPanel = () => {
    requestAnimationFrame(() => {
      document.querySelector<HTMLInputElement>('[aria-label="Edit selected months"] input')?.focus()
    })
  }

  const selectRange = (id: ServiceId, lane: Setting, months: number[]) => {
    setAnchor({ id, lane, month: months[0] ?? 0 })
    setSelected({ id, lane, months })
    setValue('')
    focusPanel()
  }

  const openService = (id: ServiceId) => {
    if (id === openId) return
    setOpenId(id)
    setSelected(null)
    setValue('')
    // Bring the first card (collapsed or not) to the top so the cards above the opened one stay in view.
    const first = Object.keys(state)[0] as ServiceId | undefined
    if (first) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      requestAnimationFrame(() => document.getElementById(serviceCardId(first))?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }))
    }
  }

  /** Task 2: removes the customisation of one setting for the selected months and says what stayed as it was. */
  const resetSelection = () => {
    if (!selected || customInSelection.length === 0) return
    const { id, lane } = selected
    const service = state[id]
    const defaultValue = service.defaults[lane]
    const shownDefault = lane === 'capacity' ? `${defaultValue}%` : formatPrice(defaultValue ?? 0)
    const otherSetting = lane === 'capacity' ? 'price' : 'capacity'
    const otherServices = (Object.keys(state) as ServiceId[]).filter((other) => other !== id).map((other) => state[other].label)
    const after = resetOverride(state, id, lane, selected.months)
    setUndo({
      id,
      before: state,
      after,
      message: `${service.label} ${lane}: ${customInSelection.length} custom ${customInSelection.length === 1 ? 'value' : 'values'} removed. ${monthList(customInSelection)} back to the ${shownDefault} default. Availability, ${otherSetting}${otherServices.length > 0 ? ` and ${otherServices.join(', ')}` : ''} are unchanged.`,
    })
    setState(after)
  }

  const resetValues = (id: ServiceId) => {
    const all = range(0, 11)
    const count = (['capacity', 'price'] as Setting[]).reduce(
      (sum, lane) => sum + all.filter((m) => resolveSetting(state[id], lane, m).source === 'custom').length, 0)
    const after = resetOverride(resetOverride(state, id, 'capacity', all), id, 'price', all)
    setUndo({ id, before: state, after, message: `${count} custom ${count === 1 ? 'value' : 'values'} removed. Availability is unchanged.` })
    setState(after)
    setSelected(null)
  }

  const error = selected && value !== '' ? validateSetting(selected.lane, Number(value)) : null

  const apply = () => {
    if (!selected || value === '' || error) return
    setState(setOverride(state, selected.id, selected.lane, selected.months, Number(value)))
    setValue('')
  }

  const raising = raise && selected?.lane === 'price'
  const percent = Number(value)
  const raiseError = raising && value !== '' ? (!Number.isFinite(percent) ? 'Enter a number.' : percent <= -100 ? 'Must be above -100%.' : null) : null
  const plan = raising && selected && value !== '' && !raiseError ? raisePrices(state[selected.id], selected.months, percent) : null
  const sample = plan?.changes[0]

  const applyRaise = () => {
    if (!selected || !plan || plan.changes.length === 0 || percent === 0) return
    const after = plan.changes.reduce((s, c) => setOverride(s, selected.id, 'price', [c.month], c.to), state)
    const sign = percent > 0 ? '+' : ''
    setUndo({ id: selected.id, before: state, after, message: `${plan.changes.length} ${plan.changes.length === 1 ? 'price' : 'prices'} changed by ${sign}${percent}%.` })
    setState(after)
    setValue('')
  }

  const customInSelection = selected
    ? selected.months.filter((m) => resolveSetting(state[selected.id], selected.lane, m).source === 'custom')
    : []

  const fieldError = raising ? raiseError : error
  const editor = selected && (
    <div
      role="region"
      aria-label="Edit selected months"
      aria-live="polite"
      className="mt-3 space-y-2 rounded-field border border-gray-300 bg-gray-100 p-3"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="text-ui">
          <b>{state[selected.id].label}</b> · {LANE_LABEL[selected.lane]} · <span className="text-gray-600">{monthList(selected.months)}</span>
        </p>
        {selected.lane === 'price' && (
          <div role="group" aria-label="Price change mode" className="flex gap-0.5 rounded-field border border-gray-300 bg-white p-0.5">
            {([false, true] as const).map((isRaise) => (
              <button
                key={String(isRaise)}
                type="button"
                aria-pressed={raise === isRaise}
                onClick={() => { setRaise(isRaise); setValue('') }}
                className={`h-[28px] cursor-pointer rounded-[8px] border-0 px-3 text-ui font-semibold ${raise === isRaise ? 'bg-brand text-black' : 'bg-transparent text-ink hover:bg-gray-100'}`}
              >
                {isRaise ? 'Increase by %' : 'Set value'}
              </button>
            ))}
          </div>
        )}
        <input
          aria-label={selected.lane === 'capacity' ? 'Capacity (%)' : raising ? 'Increase prices by (%)' : 'Price per booking (£)'}
          aria-invalid={!!fieldError}
          inputMode="decimal"
          value={value}
          placeholder={selected.lane === 'capacity' ? 'Capacity (%)' : raising ? 'Increase by (%)' : 'Price (£)'}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (raising ? applyRaise() : apply())}
          className={`w-[170px] rounded-field border bg-white px-3 py-0.5 text-ui leading-[22px] placeholder:text-gray-600 ${fieldError ? 'border-2 border-orange-strong' : 'border-gray-600'}`}
        />
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" disabled={customInSelection.length === 0} onClick={resetSelection}>
            Reset to default ({customInSelection.length} custom)
          </Button>
          {raising
            ? <Button variant="yellow" size="sm" disabled={!plan || plan.changes.length === 0 || percent === 0} onClick={applyRaise}>Apply</Button>
            : <Button variant="yellow" size="sm" disabled={value === '' || !!error} onClick={apply}>Apply</Button>}
          <Button variant="white" size="sm" onClick={() => { setSelected(null); setValue('') }}>Done</Button>
        </div>
      </div>
      {fieldError && <p role="alert" className="text-note font-semibold text-[#a84a00]">{fieldError}</p>}
      {plan && (
        <p className="text-note text-ink">
          {sample
            ? <>Preview: {monthList([sample.month])} {formatPrice(sample.from)} → <b>{formatPrice(sample.to)}</b>. {plan.changes.length} {plan.changes.length === 1 ? 'month changes' : 'months change'}, including months that are off.</>
            : 'No selected month has a price yet.'}
          {plan.skipped.length > 0 && <> Not set, skipped: {monthList(plan.skipped)}.</>}
        </p>
      )}
    </div>
  )

  return (
    <section aria-label="Service configuration 2027" className="space-y-4">

      <p className="text-note text-gray-600">
        <span className="[@media(pointer:coarse)]:hidden">Drag across Capacity or Price fields, or click their label for all 12 months, to set several months at once.</span>
        <span className="hidden [@media(pointer:coarse)]:inline">Tap a field to set one month. Switch to Several or Range to select more months, or tap a row label for all 12.</span>
      </p>
      <SegmentedControl label="Tap selects" value={tapMode} onChange={setTapMode} options={[{ id: 'one', label: 'One' }, { id: 'add', label: 'Several' }, { id: 'range', label: 'Range' }]} />

      {(Object.keys(state) as ServiceId[]).map((id) => (
        <ServiceCard
          key={id}
          id={id}
          service={state[id]}
          selected={selected}
          onPick={pick}
          onSelectRange={selectRange}
          open={openId === id}
          onOpen={openService}
          editor={selected?.id === id ? editor : null}
          onResetValues={resetValues}
          notice={undo && undo.id === id && undo.after === state && (
            <p role="status" className="mb-4 flex flex-wrap items-center gap-x-3 rounded-field bg-gray-100 px-4 py-2 text-ui text-ink">
              {undo.message}
              <button
                type="button"
                onClick={() => { setState(undo.before); setUndo(null) }}
                className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-ink underline underline-offset-2"
              >
                Undo
              </button>
            </p>
          )}
          onToggle={(sid, months, on) => setState((s) => setAvailability(s, sid, months, on))}
          onCommit={(sid, setting, months, v) => setState((s) => setOverride(s, sid, setting, months, v))}
          onDragSelect={dragSelect}
          onDragEnd={focusPanel}
          tapMode={tapMode}
        />
      ))}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-card border border-line bg-white px-5 py-2.5 md:px-5">
        <h3 className="text-small font-semibold">Visitor access</h3>
        <Badge tone="neutral">On all year · required</Badge>
        <span className="text-ui text-gray-600">Unchanged. Nothing to configure.</span>
      </div>
    </section>
  )
}
