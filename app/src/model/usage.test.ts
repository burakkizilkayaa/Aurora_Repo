import csv from '../usage-profile-start.csv?raw'
import { describe, expect, it } from 'vitest'
import {
  applyRangeEdit, effectiveSeries, effectiveSlot, initialUsage, setException, slotOf, validateValue,
} from './usage'

describe('usage model', () => {
  it('reproduces the supplied starting profile', () => {
    const rows = csv
      .trim().split('\n').slice(1).map((l: string) => Number(l.split(',')[1]))
    expect(effectiveSeries(initialUsage())).toEqual(rows)
  })

  it('applies the rising segment and the single-slot edit independently', () => {
    let s = initialUsage()
    s = applyRangeEdit(s, slotOf(8, 9), [20, 30, 40, 50, 60, 70, 80])
    s = setException(s, slotOf(7, 12), 65)
    const day = (d: number) => [9, 10, 11, 12, 13, 14, 15].map((h) => effectiveSlot(s, slotOf(d, h)).value)
    expect(day(8)).toEqual([20, 30, 40, 50, 60, 70, 80])
    expect(day(7)).toEqual([60, 60, 60, 65, 40, 80, 80])
  })

  it('rejects out-of-range values', () => {
    expect(validateValue(120)).not.toBeNull()
    expect(validateValue(-1)).not.toBeNull()
    expect(validateValue(0)).toBeNull()
  })
})
