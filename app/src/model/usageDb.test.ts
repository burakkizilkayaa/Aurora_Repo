import startCsv from '../usage-profile-start.csv?raw'
import templateCsv from '../daily-usage-template.csv?raw'
import { describe, expect, it } from 'vitest'
import { effectiveSeries, initialUsage, slotOf, SLOT_COUNT } from './usage'
import { baselineFrom, buildSeed, exceptionsFrom } from './usageDb'

describe('usage database seed', () => {
  const seed = buildSeed(templateCsv, startCsv)

  it('seeds 24 hourly values per pattern and 336 start rows', () => {
    expect(seed.patterns.weekday).toHaveLength(24)
    expect(seed.patterns.weekend).toHaveLength(24)
    expect(seed.patterns.holiday).toHaveLength(24)
    expect(seed.startRows).toHaveLength(SLOT_COUNT)
    expect(seed.startRows[0]?.timestamp).toBe('2027-04-05T00:00:00Z')
    expect(seed.startRows[SLOT_COUNT - 1]?.timestamp).toBe('2027-04-18T23:00:00Z')
  })

  it('derives exactly one exception: Monday 12 April 12:00 = 25%', () => {
    expect(exceptionsFrom(seed.patterns, seed.startRows)).toEqual({ [slotOf(7, 12)]: 25 })
  })

  it('does not apply the two files additively: the baseline equals the start profile', () => {
    expect(effectiveSeries(baselineFrom(seed))).toEqual(seed.startRows.map((r) => r.usagePct))
  })

  it('agrees with the in-memory starting state', () => {
    expect(baselineFrom(seed)).toEqual(initialUsage())
  })

  it('rejects a start profile with the wrong number of rows', () => {
    expect(() => buildSeed(templateCsv, 'timestamp_utc,usage_pct\n2027-04-05T00:00:00Z,0\n')).toThrow()
  })
})
