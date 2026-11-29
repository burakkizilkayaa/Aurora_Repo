import { describe, expect, it } from 'vitest'
import { checkValueText } from './usageValues'

describe('checkValueText', () => {
  it('accepts values from 0 to 100, including 0 and 100', () => {
    expect(checkValueText('0, 65, 100')).toEqual({ values: [0, 65, 100], problem: null, fixedText: null })
  })

  it('names 120 and offers to cap it', () => {
    expect(checkValueText('120')).toEqual({ values: [120], problem: '120% is above 100%.', fixedText: '100' })
    expect(checkValueText('20, 30, 120, 50')).toMatchObject({ problem: 'Value 3 of 4: 120% is above 100%.', fixedText: '20, 30, 100, 50' })
  })

  it('handles negative values and text', () => {
    expect(checkValueText('-5').problem).toBe('-5% is below 0%.')
    expect(checkValueText('-5').fixedText).toBe('0')
    expect(checkValueText('20, abc')).toMatchObject({ problem: 'Value 2 of 2: "abc" is not a number.', fixedText: null })
  })

  it('treats empty input as no values and no problem', () => {
    expect(checkValueText('  ')).toEqual({ values: [], problem: null, fixedText: null })
  })
})
