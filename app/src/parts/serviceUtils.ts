import { rangeLabel, type ServiceId, type Setting } from '../model/services'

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
