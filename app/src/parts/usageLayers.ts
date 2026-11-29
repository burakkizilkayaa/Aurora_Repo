import { dayKind, dayOf, hourOf, type SlotSource, type UsageState } from '../model/usage'

export type Layer = { source: SlotSource; value: number }

/** Every layer that holds a value for a slot, top first: exception, then range edit, then the daily pattern. */
export const slotLayers = (state: UsageState, slot: number): Layer[] => {
  const layers: Layer[] = []
  const exception = state.exceptions[slot]
  if (exception !== undefined) layers.push({ source: 'exception', value: exception })
  for (let i = state.rangeEdits.length - 1; i >= 0; i--) {
    const edit = state.rangeEdits[i]
    const value = edit ? edit.values[slot - edit.startSlot] : undefined
    if (edit && slot >= edit.startSlot && value !== undefined) {
      layers.push({ source: 'range', value })
      break
    }
  }
  layers.push({ source: 'pattern', value: state.patterns[dayKind(dayOf(slot))][hourOf(slot)] ?? 0 })
  return layers
}

export const layerName = (source: SlotSource, slot: number) =>
  source === 'pattern' ? `${dayKind(dayOf(slot))} pattern` : source === 'range' ? 'range edit' : 'exception'

/** "25% exception, over weekday pattern 40%" */
export const describeLayers = (layers: Layer[], slot: number) => {
  const [top, ...below] = layers
  if (!top) return ''
  const head = `${top.value}% ${layerName(top.source, slot)}`
  return below.length === 0 ? head : `${head}, over ${below.map((l) => `${layerName(l.source, slot)} ${l.value}%`).join(', over ')}`
}
