import {
  MONTHS, initialServices, rangeLabel, resolveSetting, setAvailability, setOverride,
  type ServiceConfig, type ServiceId, type ServicesState, type Setting,
} from '../model/services'

/** How a tap selects months on a touch screen: one month, add to the selection, or extend a range. */
export type TapMode = 'one' | 'add' | 'range'

export type Selection = { id: ServiceId; lane: Setting; months: number[] }

export const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)

/** "Mar–Oct, Dec" style label for a list of month indexes. */
export const monthList = (months: number[]) => {
  const groups: number[][] = []
  months.forEach((m) => {
    const last = groups[groups.length - 1]
    if (last && m === (last[last.length - 1] ?? -2) + 1) last.push(m)
    else groups.push([m])
  })
  return groups.map((g) => rangeLabel(g[0] ?? 0, g[g.length - 1] ?? 0)).join(', ')
}

export type PriceSummary = { min: number; max: number; average: number; priced: number }

/** Price figures over open months that have a price. Months without a price are left out, never counted as £0. */
export const priceSummary = (service: ServiceConfig): PriceSummary | null => {
  const prices = MONTHS.flatMap((_, m) => {
    const value = service.available[m] ? resolveSetting(service, 'price', m).value : null
    return value === null ? [] : [value]
  })
  if (prices.length === 0) return null
  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
    average: prices.reduce((sum, p) => sum + p, 0) / prices.length,
    priced: prices.length,
  }
}

export const formatPrice = (value: number) => `£${Number.isInteger(value) ? value : value.toFixed(2)}`

export type PriceRaise = { changes: { month: number; from: number; to: number }[]; skipped: number[] }

/** New prices after raising by a percentage, rounded to pence. Closed months are included; months with no price are skipped, never treated as £0. */
export const raisePrices = (service: ServiceConfig, months: number[], percent: number): PriceRaise => {
  const changes: PriceRaise['changes'] = []
  const skipped: number[] = []
  months.forEach((month) => {
    const from = resolveSetting(service, 'price', month).value
    if (from === null) skipped.push(month)
    else changes.push({ month, from, to: Math.round(from * (1 + percent / 100) * 100) / 100 })
  })
  return { changes, skipped }
}

/** The Task 1 setup supplied in the brief. */
export const suppliedServices = (): ServicesState => {
  let s = initialServices()
  s = setAvailability(s, 'desk', range(0, 11), false)
  s = setAvailability(s, 'desk', range(2, 9), true)
  s = setOverride(s, 'desk', 'capacity', range(5, 7), 60)
  s = setOverride(s, 'desk', 'price', range(6, 9), 12)
  s = setAvailability(s, 'event', range(3, 8), true)
  return setOverride(s, 'event', 'price', range(3, 8), 40)
}

export type SettingRun = { from: number; to: number; value: number | null; source: 'default' | 'custom' }

/** Consecutive open months that share the same value and source, for the written check. Closed months are left out. */
export const settingRuns = (service: ServiceConfig, setting: Setting): SettingRun[] => {
  const runs: SettingRun[] = []
  MONTHS.forEach((_, month) => {
    if (!service.available[month]) return
    const { value, source } = resolveSetting(service, setting, month)
    const last = runs[runs.length - 1]
    if (last && last.to === month - 1 && last.value === value && last.source === source) last.to = month
    else runs.push({ from: month, to: month, value, source })
  })
  return runs
}

export const openMonths = (service: ServiceConfig) => MONTHS.flatMap((_, month) => (service.available[month] ? [month] : []))
