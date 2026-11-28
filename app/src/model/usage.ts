import templateCsv from '../daily-usage-template.csv?raw'

export type PatternKind = 'weekday' | 'weekend' | 'holiday'
export type Patterns = Record<PatternKind, number[]>

export type RangeEdit = { id: number; startSlot: number; values: number[] }

export type UsageState = {
  patterns: Patterns
  rangeEdits: RangeEdit[]
  exceptions: Record<number, number>
  nextId: number
}

export type SlotSource = 'pattern' | 'range' | 'exception'

export const FIRST_DAY = Date.UTC(2027, 3, 5)
export const DAY_COUNT = 14
export const SLOT_COUNT = DAY_COUNT * 24

const HOLIDAY_DAYS = [4, 5, 6] // 9–11 April (index from 5 April)

export const dayDate = (day: number) => new Date(FIRST_DAY + day * 86400000)

export const dayKind = (day: number): PatternKind => {
  if (HOLIDAY_DAYS.includes(day)) return 'holiday'
  const weekDay = dayDate(day).getUTCDay()
  return weekDay === 0 || weekDay === 6 ? 'weekend' : 'weekday'
}

export const slotOf = (day: number, hour: number) => day * 24 + hour
export const dayOf = (slot: number) => Math.floor(slot / 24)
export const hourOf = (slot: number) => slot % 24

export const validateValue = (raw: number): string | null => {
  if (!Number.isFinite(raw)) return 'Enter a number.'
  if (raw < 0 || raw > 100) return 'Usage must be between 0% and 100%.'
  return null
}

export const parsePatterns =(csv: string): Patterns => {
  const rows = csv.trim().split('\n').slice(1).map((line) => line.split(',').map(Number))
  const column = (i: number) => rows.map((r) => r[i] ?? 0)
  return { weekday: column(1), weekend: column(2), holiday: column(3) }
}

export const initialUsage = (): UsageState => ({
  patterns: parsePatterns(templateCsv),
  rangeEdits: [],
  exceptions: { [slotOf(7, 12)]: 25 }, // Mon 12 April 12:00
  nextId: 1,
})

export const effectiveSlot = (state: UsageState, slot: number): { value: number; source: SlotSource } => {
  const exception = state.exceptions[slot]
  if (exception !== undefined) return { value: exception, source: 'exception' }
  for (let i = state.rangeEdits.length - 1; i >= 0; i--) {
    const edit = state.rangeEdits[i]
    if (!edit) continue
    const offset = slot - edit.startSlot
    const value = edit.values[offset]
    if (offset >= 0 && value !== undefined) return { value, source: 'range' }
  }
  const pattern = state.patterns[dayKind(dayOf(slot))]
  return { value: pattern[hourOf(slot)] ?? 0, source: 'pattern' }
}

export const effectiveSeries = (state: UsageState): number[] =>
  Array.from({ length: SLOT_COUNT }, (_, slot) => effectiveSlot(state, slot).value)

export const applyRangeEdit = (state: UsageState, startSlot: number, values: number[]): UsageState => ({
  ...state,
  rangeEdits: [...state.rangeEdits, { id: state.nextId, startSlot, values }],
  nextId: state.nextId + 1,
})

export const setException = (state: UsageState, slot: number, value: number): UsageState => ({
  ...state,
  exceptions: { ...state.exceptions, [slot]: value },
})

export const removeException = (state: UsageState, slot: number): UsageState => {
  const { [slot]: _removed, ...rest } = state.exceptions
  return { ...state, exceptions: rest }
}

export const setPatternValue = (state: UsageState, kind: PatternKind, hour: number, value: number): UsageState => ({
  ...state,
  patterns: { ...state.patterns, [kind]: state.patterns[kind].map((v, h) => (h === hour ? value : v)) },
})

export const daysOfKind = (kind: PatternKind) =>
  Array.from({ length: DAY_COUNT }, (_, d) => d).filter((d) => dayKind(d) === kind)

export const formatSlot = (slot: number) => {
  const d = dayDate(dayOf(slot))
  const name = d.toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' })
  return `${name} ${d.getUTCDate()} Apr, ${String(hourOf(slot)).padStart(2, '0')}:00`
}
