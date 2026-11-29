import { describe, expect, it } from 'vitest'
import { applyRangeEdit, initialUsage, slotOf } from '../model/usage'
import { describeLayers, slotLayers } from './usageLayers'

describe('slotLayers', () => {
  it('lists the exception over the weekday pattern for 12 April 12:00', () => {
    const slot = slotOf(7, 12)
    expect(slotLayers(initialUsage(), slot)).toEqual([{ source: 'exception', value: 25 }, { source: 'pattern', value: 40 }])
    expect(describeLayers(slotLayers(initialUsage(), slot), slot)).toBe('25% exception, over weekday pattern 40%')
  })

  it('puts a range edit between the exception and the pattern', () => {
    const state = applyRangeEdit(initialUsage(), slotOf(7, 10), [10, 20, 30])
    const layers = slotLayers(state, slotOf(7, 12))
    expect(layers.map((l) => l.source)).toEqual(['exception', 'range', 'pattern'])
    expect(slotLayers(state, slotOf(8, 9)).map((l) => l.source)).toEqual(['pattern'])
  })
})
