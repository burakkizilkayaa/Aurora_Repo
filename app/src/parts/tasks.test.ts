import { describe, expect, it } from 'vitest'
import { isReady, missingPriceMonths, resetOverride, resolveSetting, setAvailability, initialServices, MONTHS } from '../model/services'
import { range, settingRuns, suppliedServices } from './serviceUtils'

const month = (name: string) => MONTHS.indexOf(name as (typeof MONTHS)[number])
const monthsBetween = (from: string, to: string) => range(month(from), month(to))

describe('Task 1: the supplied setup', () => {
  const { desk, event } = suppliedServices()

  it('Desk bookings: on March–October, off otherwise', () => {
    expect(desk.available.map((on, m) => (on ? m : -1)).filter((m) => m >= 0)).toEqual(monthsBetween('Mar', 'Oct'))
  })

  it('Desk bookings: 60% custom in June–August, 100% default in the other active months', () => {
    monthsBetween('Mar', 'Oct').forEach((m) => {
      const inSummer = m >= month('Jun') && m <= month('Aug')
      expect(resolveSetting(desk, 'capacity', m)).toEqual(inSummer ? { value: 60, source: 'custom' } : { value: 100, source: 'default' })
    })
  })

  it('Desk bookings: £10 default through June, £12 custom July–October', () => {
    monthsBetween('Mar', 'Jun').forEach((m) => expect(resolveSetting(desk, 'price', m)).toEqual({ value: 10, source: 'default' }))
    monthsBetween('Jul', 'Oct').forEach((m) => expect(resolveSetting(desk, 'price', m)).toEqual({ value: 12, source: 'custom' }))
  })

  it('Event space: on April–September, £40 custom price, capacity left at the 60% default', () => {
    expect(event.available.map((on, m) => (on ? m : -1)).filter((m) => m >= 0)).toEqual(monthsBetween('Apr', 'Sep'))
    monthsBetween('Apr', 'Sep').forEach((m) => {
      expect(resolveSetting(event, 'price', m)).toEqual({ value: 40, source: 'custom' })
      expect(resolveSetting(event, 'capacity', m)).toEqual({ value: 60, source: 'default' })
    })
    expect(isReady(event)).toBe(true)
  })
})

describe('Task 2: remove only the Desk capacity customisation', () => {
  const before = suppliedServices()
  const after = resetOverride(before, 'desk', 'capacity', monthsBetween('Jun', 'Aug'))

  it('returns June–August to the 100% default', () => {
    monthsBetween('Jun', 'Aug').forEach((m) => expect(resolveSetting(after.desk, 'capacity', m)).toEqual({ value: 100, source: 'default' }))
  })

  it('leaves availability, custom pricing and Event space exactly as they were', () => {
    expect(after.desk.available).toEqual(before.desk.available)
    expect(after.desk.overrides.price).toEqual(before.desk.overrides.price)
    expect(after.event).toEqual(before.event)
  })
})

describe('Rules', () => {
  it('Event space is not ready when it is on without a price, and "not set" is not £0', () => {
    const turnedOn = setAvailability(initialServices(), 'event', [3], true)
    expect(isReady(turnedOn.event)).toBe(false)
    expect(missingPriceMonths(turnedOn.event)).toEqual([3])
    expect(resolveSetting(turnedOn.event, 'price', 3).value).toBeNull()
  })

  it('turning a service off keeps its values', () => {
    const off = setAvailability(suppliedServices(), 'desk', range(0, 11), false)
    expect(resolveSetting(off.desk, 'price', month('Aug'))).toEqual({ value: 12, source: 'custom' })
    expect(resolveSetting(off.desk, 'capacity', month('Jul'))).toEqual({ value: 60, source: 'custom' })
  })
})

describe('Written check (settingRuns)', () => {
  const { desk, event } = suppliedServices()
  const label = (r: { from: number; to: number; value: number | null; source: string }) => `${r.value} ${r.source} ${MONTHS[r.from]}-${MONTHS[r.to]}`

  it('describes Desk capacity and price with their source', () => {
    expect(settingRuns(desk, 'capacity').map(label)).toEqual(['100 default Mar-May', '60 custom Jun-Aug', '100 default Sep-Oct'])
    expect(settingRuns(desk, 'price').map(label)).toEqual(['10 default Mar-Jun', '12 custom Jul-Oct'])
  })

  it('describes Event space and leaves closed months out', () => {
    expect(settingRuns(event, 'price').map(label)).toEqual(['40 custom Apr-Sep'])
    expect(settingRuns(initialServices().event, 'price')).toEqual([])
  })
})
