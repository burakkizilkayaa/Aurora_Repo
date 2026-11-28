import { describe, expect, it } from 'vitest'
import { initialServices, setAvailability, setOverride } from '../model/services'
import { priceSummary, raisePrices } from './serviceUtils'

describe('priceSummary', () => {
  it('is null when no open month has a price', () => {
    expect(priceSummary(initialServices().event)).toBeNull()
  })

  it('ignores closed months and months with no price', () => {
    let s = initialServices()
    s = setAvailability(s, 'desk', Array.from({ length: 12 }, (_, i) => i), false)
    s = setAvailability(s, 'desk', [2, 3], true)
    s = setOverride(s, 'desk', 'price', [2], 10)
    s = setOverride(s, 'desk', 'price', [3], 14)
    s = setOverride(s, 'desk', 'price', [0], 99)
    const summary = priceSummary(s.desk)
    expect(summary?.min).toBe(10)
    expect(summary?.max).toBe(14)
    expect(summary?.average).toBe(12)
  })
})

describe('raisePrices', () => {
  it('raises closed months too, rounds to pence and skips unpriced months', () => {
    let s = initialServices()
    s = setAvailability(s, 'desk', [0], false)
    s = setOverride(s, 'desk', 'price', [1], 12.5)
    const { changes } = raisePrices(s.desk, [0, 1], 3)
    expect(changes).toEqual([{ month: 0, from: 10, to: 10.3 }, { month: 1, from: 12.5, to: 12.88 }])
    expect(raisePrices(s.event, [0, 1], 3)).toEqual({ changes: [], skipped: [0, 1] })
  })
})
