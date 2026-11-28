import { describe, expect, it } from 'vitest'
import { initialServices, resolveSetting } from '../model/services'
import { effectiveSeries, initialUsage } from '../model/usage'
import { suppliedServices } from '../parts/serviceUtils'
import { buildWorkbook, loadWorkbook, parseWorkbook, saveWorkbook, type DataSnapshot } from './workbook'

const snapshotOf = (services = suppliedServices()): DataSnapshot => {
  const usage = initialUsage()
  return { services, patterns: usage.patterns, series: effectiveSeries(usage) }
}

describe('Excel round trip', () => {
  it('exports and re-imports the supplied setup unchanged', async () => {
    const original = snapshotOf()
    const result = await parseWorkbook(await buildWorkbook(original))
    expect(result.errors).toEqual([])
    expect(result.sheets).toEqual(['Services', 'Patterns', 'Start profile'])
    expect(result.services).toEqual(original.services)
    expect(result.usage?.patterns).toEqual(original.patterns)
    expect(result.usage?.startRows.map((r) => r.usagePct)).toEqual(original.series)
  })

  it('keeps "not set" as not set and a value equal to the default as the default', async () => {
    const result = await parseWorkbook(await buildWorkbook(snapshotOf(initialServices())))
    expect(result.errors).toEqual([])
    expect(result.services && resolveSetting(result.services.event, 'price', 0)).toEqual({ value: null, source: 'default' })
    expect(result.services && resolveSetting(result.services.desk, 'capacity', 0)).toEqual({ value: 100, source: 'default' })
  })

  it('reports the exact row when a value is invalid, and imports nothing', async () => {
    const book = await loadWorkbook(await buildWorkbook(snapshotOf()))
    if (!book) throw new Error('workbook did not load')
    book.getWorksheet('Services')!.getCell('D4').value = 140
    book.getWorksheet('Start profile')!.getCell('B10').value = -5
    const result = await parseWorkbook(await saveWorkbook(book))
    expect(result.services).toBeUndefined()
    expect(result.usage).toBeUndefined()
    expect(result.errors.join('\n')).toContain('Services row 4')
    expect(result.errors.join('\n')).toContain('Start profile row 10')
  })

  it('requires Patterns and Start profile together', async () => {
    const book = await loadWorkbook(await buildWorkbook(snapshotOf()))
    if (!book) throw new Error('workbook did not load')
    book.removeWorksheet('Patterns')
    const result = await parseWorkbook(await saveWorkbook(book))
    expect(result.errors).toContain('Patterns and Start profile must be imported together.')
  })

  it('rejects a file that is not a workbook', async () => {
    const result = await parseWorkbook(new Uint8Array([1, 2, 3]))
    expect(result.errors.length).toBe(1)
  })
})
