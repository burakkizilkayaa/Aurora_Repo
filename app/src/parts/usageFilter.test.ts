import { describe, expect, it } from 'vitest'
import { NO_FILTER, autoHourRange, isFiltered, matchesLayer, matchesLevel, visibleDays, visibleHours } from './usageFilter'

describe('map filters', () => {
  it('shows every day and hour when nothing is filtered', () => {
    expect(visibleDays(NO_FILTER)).toHaveLength(14)
    expect(visibleHours(NO_FILTER)).toHaveLength(24)
    expect(isFiltered(NO_FILTER)).toBe(false)
  })

  it('filters by day type using the supplied calendar', () => {
    expect(visibleDays({ ...NO_FILTER, fromDay: 3, toDay: 5 })).toEqual([3, 4, 5])
    expect(isFiltered({ ...NO_FILTER, toDay: 9 })).toBe(true)
    expect(visibleDays({ ...NO_FILTER, kind: 'weekday' })).toEqual([0, 1, 2, 3, 7, 8, 9, 10, 11])
    expect(visibleDays({ ...NO_FILTER, kind: 'weekend' })).toEqual([12, 13])
    expect(visibleDays({ ...NO_FILTER, kind: 'holiday' })).toEqual([4, 5, 6])
  })

  it('filters by hour range, both ends included', () => {
    expect(visibleHours({ ...NO_FILTER, fromHour: 9, toHour: 12 })).toEqual([9, 10, 11, 12])
  })

  it('matches usage levels at their boundaries', () => {
    expect([0, 1, 29, 30, 59, 60, 100].map((v) => (['zero', 'low', 'medium', 'high'] as const).filter((l) => matchesLevel(l, v)).join())).toEqual(['zero', 'low', 'low', 'medium', 'medium', 'high', 'high'])
    expect(matchesLevel('any', 42)).toBe(true)
  })

  it('filters by the layer a value comes from', () => {
    expect(matchesLayer('all', 'range')).toBe(true)
    expect(matchesLayer('exception', 'exception')).toBe(true)
    expect(matchesLayer('exception', 'pattern')).toBe(false)
    expect(isFiltered({ ...NO_FILTER, layer: 'range' })).toBe(true)
  })
})

describe('autoHourRange', () => {
  it('shows 07:00–21:00 when everything outside it is 0%', () => {
    expect(autoHourRange((_, hour) => (hour >= 7 && hour <= 21 ? 40 : 0))).toEqual([7, 21])
  })

  it('widens to include an hour outside the default that holds a value', () => {
    expect(autoHourRange((day, hour) => (day === 3 && hour === 5 ? 15 : 0))).toEqual([5, 21])
    expect(autoHourRange((day, hour) => (day === 3 && hour === 23 ? 15 : 0))).toEqual([7, 23])
  })
})
