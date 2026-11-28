import { describe, expect, it } from 'vitest'
import {
  initialServices, isReady, resetOverride, resolveSetting, setAvailability, setOverride,
} from './services'

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)

const configured = () => {
  let s = initialServices()
  s = setAvailability(s, 'desk', range(0, 11), false)
  s = setAvailability(s, 'desk', range(2, 9), true)
  s = setOverride(s, 'desk', 'capacity', range(5, 7), 60)
  s = setOverride(s, 'desk', 'price', range(6, 9), 12)
  s = setAvailability(s, 'event', range(3, 8), true)
  s = setOverride(s, 'event', 'price', range(3, 8), 40)
  return s
}

describe('service config', () => {
  it('supports the supplied setup', () => {
    const s = configured()
    expect(resolveSetting(s.desk, 'capacity', 6)).toEqual({ value: 60, source: 'custom' })
    expect(resolveSetting(s.desk, 'capacity', 8)).toEqual({ value: 100, source: 'default' })
    expect(resolveSetting(s.desk, 'price', 5)).toEqual({ value: 10, source: 'default' })
    expect(isReady(s.event)).toBe(true)
  })

  it('treats a missing price as not ready, not £0', () => {
    expect(isReady(setAvailability(initialServices(), 'event', [3], true).event)).toBe(false)
  })

  it('resets only the desk capacity override', () => {
    const before = configured()
    const after = resetOverride(before, 'desk', 'capacity', range(5, 7))
    expect(resolveSetting(after.desk, 'capacity', 6).source).toBe('default')
    expect(after.desk.available).toEqual(before.desk.available)
    expect(after.desk.overrides.price).toEqual(before.desk.overrides.price)
    expect(after.event).toEqual(before.event)
  })
})
