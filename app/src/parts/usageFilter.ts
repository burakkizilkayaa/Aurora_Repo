import { DAY_COUNT, dayKind, type PatternKind, type SlotSource } from '../model/usage'

/** View filters for the hourly map. They only change what is shown; they never change the data or the selection. */
export type UsageLevel = 'any' | 'zero' | 'low' | 'medium' | 'high'

export type MapFilter = {
  kind: 'all' | PatternKind
  /** First and last day shown, as day indexes from 5 April. */
  fromDay: number
  toDay: number
  fromHour: number
  toHour: number
  level: UsageLevel
  /** Which layer a value comes from: the daily pattern, a range edit or a single-slot exception. */
  layer: 'all' | SlotSource
}

export const NO_FILTER: MapFilter = { kind: 'all', fromDay: 0, toDay: DAY_COUNT - 1, fromHour: 0, toHour: 23, level: 'any', layer: 'all' }

export const LEVELS: { id: UsageLevel; label: string }[] = [
  { id: 'any', label: 'Any' },
  { id: 'zero', label: '0%' },
  { id: 'low', label: '1–29%' },
  { id: 'medium', label: '30–59%' },
  { id: 'high', label: '60–100%' },
]

export const matchesLevel = (level: UsageLevel, value: number) => {
  switch (level) {
    case 'any': return true
    case 'zero': return value === 0
    case 'low': return value >= 1 && value < 30
    case 'medium': return value >= 30 && value < 60
    case 'high': return value >= 60
  }
}

export const LAYERS: { id: MapFilter['layer']; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pattern', label: 'Pattern' },
  { id: 'range', label: 'Range edits' },
  { id: 'exception', label: 'Exceptions' },
]

export const matchesLayer = (layer: MapFilter['layer'], source: SlotSource) => layer === 'all' || layer === source

export const visibleDays = (filter: MapFilter) =>
  Array.from({ length: DAY_COUNT }, (_, day) => day)
    .filter((day) => day >= filter.fromDay && day <= filter.toDay)
    .filter((day) => filter.kind === 'all' || dayKind(day) === filter.kind)

export const visibleHours = (filter: MapFilter) =>
  Array.from({ length: filter.toHour - filter.fromHour + 1 }, (_, i) => filter.fromHour + i)

export const isFiltered = (filter: MapFilter) =>
  filter.kind !== 'all' || filter.fromDay !== 0 || filter.toDay !== DAY_COUNT - 1 || filter.fromHour !== 0 || filter.toHour !== 23 || filter.level !== 'any' || filter.layer !== 'all'

/** The hours the map shows by default: 07:00–21:00, widened only if some hour outside it holds a value above 0%. */
export const DEFAULT_HOURS: [number, number] = [7, 21]

export const autoHourRange = (valueAt: (day: number, hour: number) => number): [number, number] => {
  let first: number = DEFAULT_HOURS[0]
  let last: number = DEFAULT_HOURS[1]
  for (let day = 0; day < DAY_COUNT; day++) {
    for (let hour = 0; hour < 24; hour++) {
      if (valueAt(day, hour) > 0) {
        first = Math.min(first, hour)
        last = Math.max(last, hour)
      }
    }
  }
  return [first, last]
}
