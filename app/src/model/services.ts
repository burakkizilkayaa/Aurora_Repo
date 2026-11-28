export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const

export type ServiceId = 'desk' | 'event'
export type Setting = 'capacity' | 'price'

export type ServiceConfig = {
  label: string
  available: boolean[]
  defaults: { capacity: number; price: number | null }
  overrides: { capacity: Record<number, number>; price: Record<number, number> }
}

export type ServicesState = Record<ServiceId, ServiceConfig>

export type Resolved<T> = { value: T; source: 'default' | 'custom' }

export const initialServices = (): ServicesState => ({
  desk: {
    label: 'Desk bookings',
    available: new Array<boolean>(12).fill(true),
    defaults: { capacity: 100, price: 10 },
    overrides: { capacity: {}, price: {} },
  },
  event: {
    label: 'Event space',
    available: new Array<boolean>(12).fill(false),
    defaults: { capacity: 60, price: null },
    overrides: { capacity: {}, price: {} },
  },
})

export const resolveSetting = (service: ServiceConfig, setting: Setting, month: number): Resolved<number | null> => {
  const custom = service.overrides[setting][month]
  return custom !== undefined
    ? { value: custom, source: 'custom' }
    : { value: service.defaults[setting], source: 'default' }
}

export const validateSetting = (setting: Setting, value: number): string | null => {
  if (!Number.isFinite(value)) return 'Enter a number.'
  if (setting === 'capacity' && (value < 0 || value > 100)) return 'Capacity must be between 0% and 100%.'
  if (setting === 'price' && value < 0) return 'Price cannot be negative.'
  return null
}

const update = (state: ServicesState, id: ServiceId, change: (s: ServiceConfig) => ServiceConfig): ServicesState => ({
  ...state,
  [id]: change(state[id]),
})

export const setAvailability = (state: ServicesState, id: ServiceId, months: number[], on: boolean) =>
  update(state, id, (s) => ({ ...s, available: s.available.map((v, m) => (months.includes(m) ? on : v)) }))

export const setOverride = (state: ServicesState, id: ServiceId, setting: Setting, months: number[], value: number) =>
  update(state, id, (s) => ({
    ...s,
    overrides: {
      ...s.overrides,
      [setting]: { ...s.overrides[setting], ...Object.fromEntries(months.map((m) => [m, value])) },
    },
  }))

export const resetOverride = (state: ServicesState, id: ServiceId, setting: Setting, months: number[]) =>
  update(state, id, (s) => ({
    ...s,
    overrides: {
      ...s.overrides,
      [setting]: Object.fromEntries(
        Object.entries(s.overrides[setting]).filter(([m]) => !months.includes(Number(m))),
      ),
    },
  }))

/** Months where the service is on but has no price (Not set is not £0). */
export const missingPriceMonths = (service: ServiceConfig): number[] =>
  MONTHS.map((_, m) => m).filter((m) => service.available[m] && resolveSetting(service, 'price', m).value === null)

export const isReady = (service: ServiceConfig) => missingPriceMonths(service).length === 0

/** Groups consecutive months with equal keys into runs, e.g. "Mar–Oct". */
export const runs = <T,>(items: T[], same: (a: T, b: T) => boolean) => {
  const out: { from: number; to: number; item: T }[] = []
  items.forEach((item, i) => {
    const last = out[out.length - 1]
    if (last && same(last.item, item)) last.to = i
    else out.push({ from: i, to: i, item })
  })
  return out
}

export const rangeLabel = (from: number, to: number) =>
  from === to ? MONTHS[from] : `${MONTHS[from]}–${MONTHS[to]}`
