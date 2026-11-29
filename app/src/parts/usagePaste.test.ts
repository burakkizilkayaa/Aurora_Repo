import { describe, expect, it } from 'vitest'
import { parsePastedValues } from './usagePaste'

describe('parsePastedValues', () => {
  it('reads a spreadsheet column and starts at the selected hour', () => {
    expect(parsePastedValues('20\n30\n40\n50\n60\n70\n80', 9)).toEqual({ ok: true, values: [20, 30, 40, 50, 60, 70, 80], firstHour: 9 })
  })

  it('accepts commas, tabs and % signs', () => {
    expect(parsePastedValues('20%, 30%\t40%', 0)).toEqual({ ok: true, values: [20, 30, 40], firstHour: 0 })
  })

  it('fills the whole day with 24 values', () => {
    const result = parsePastedValues(Array.from({ length: 24 }, (_, i) => i).join(','), 15)
    expect(result).toMatchObject({ ok: true, firstHour: 0 })
  })

  it('rejects 120% and names the value, and rejects text, empty input, too many values and passing midnight', () => {
    expect(parsePastedValues('20, 120, 40', 9)).toEqual({ ok: false, error: 'Value 2 (120) is outside 0–100%. Nothing was changed.' })
    expect(parsePastedValues('abc', 9).ok).toBe(false)
    expect(parsePastedValues('  ', 9).ok).toBe(false)
    expect(parsePastedValues(new Array(25).fill('10').join(' '), 0).ok).toBe(false)
    expect(parsePastedValues('10 20 30 40', 22).ok).toBe(false)
  })
})
