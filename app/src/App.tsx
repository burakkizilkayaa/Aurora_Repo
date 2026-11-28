import { useState } from 'react'
import { initialServices } from './model/services'
import { effectiveSeries } from './model/usage'
import { DataMenu } from './parts/DataMenu'
import { ServiceConfig } from './parts/ServiceConfig'
import { UsageEditor } from './parts/UsageEditor'
import { suppliedServices } from './parts/serviceUtils'
import { useServicesState } from './parts/useServicesState'
import { useUsageStore } from './parts/useUsageStore'
import { Container, Section, SiteHeader, Tabs, panelId, tabId, type TabItem } from './ui'

const ID_PREFIX = 'part'

const PARTS = [
  {
    id: 'services',
    label: 'Part 1 · Services',
    title: 'Service configuration, January–December 2027',
    intro: '',
  },
  {
    id: 'usage',
    label: 'Part 2 · Usage profile',
    title: 'Expected-usage profile, 5–18 April 2027 (UTC)',
    intro: 'Hourly values from three daily patterns. Choose the scope of a change, preview it, then apply.',
  },
] as const

const TAB_ITEMS: TabItem[] = PARTS.map(({ id, label }) => ({ id, label }))

type Notice = { kind: 'ok' | 'error'; lines: string[] }

const MAX_LINES = 8
const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

export const App = () => {
  const [activeId, setActiveId] = useState<string>(PARTS[0].id)
  const [services, setServices] = useServicesState()
  const usageStore = useUsageStore()
  const [dataVersion, setDataVersion] = useState(0)
  const [notice, setNotice] = useState<Notice | null>(null)
  const part = PARTS.find((p) => p.id === activeId) ?? PARTS[0]

  const exportExcel = async () => {
    const { buildWorkbook } = await import('./data/workbook')
    const bytes = await buildWorkbook({
      services,
      patterns: usageStore.usage.patterns,
      series: effectiveSeries(usageStore.usage),
    })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([bytes], { type: XLSX_TYPE }))
    link.download = 'workspace-planning-data.xlsx'
    link.click()
    URL.revokeObjectURL(link.href)
    setNotice({ kind: 'ok', lines: ['Exported workspace-planning-data.xlsx (Services, Patterns, Start profile).'] })
  }

  const importExcel = async (file: File) => {
    try {
      await runImport(file)
    } catch (error) {
      setNotice({ kind: 'error', lines: ['Nothing was imported.', `The file could not be processed${error instanceof Error ? `: ${error.message}` : '.'}`] })
    }
  }

  const runImport = async (file: File) => {
    const { parseWorkbook } = await import('./data/workbook')
    const result = await parseWorkbook(await file.arrayBuffer())
    if (result.errors.length > 0) {
      setNotice({ kind: 'error', lines: ['Nothing was imported.', ...result.errors] })
      return
    }
    if (result.services) setServices(result.services)
    if (result.usage) await usageStore.replaceBaseline(result.usage)
    setDataVersion((v) => v + 1)
    setNotice({ kind: 'ok', lines: [`Imported ${result.sheets.join(', ')} from ${file.name}.`] })
  }

  const loadExample = () => {
    if (!window.confirm('Load the Task 1 example into Part 1? Your current Part 1 changes are replaced.')) return
    setServices(suppliedServices())
    setDataVersion((v) => v + 1)
    setNotice({ kind: 'ok', lines: ['Loaded the Task 1 example into Part 1 (Desk bookings Mar–Oct, Event space Apr–Sep).'] })
  }

  const restoreSupplied = async () => {
    if (!window.confirm('Restore the starting data from the brief? Your changes in both parts, including imported data, are replaced.')) return
    setServices(initialServices())
    await usageStore.restoreSupplied()
    setDataVersion((v) => v + 1)
    setNotice({ kind: 'ok', lines: ['Restored the starting data from the brief in both parts.'] })
  }

  return (
    <>
      <SiteHeader
        title={part.title}
        subtitle={part.intro}
        nav={
          <div className="flex flex-wrap items-end gap-x-6">
            <DataMenu onExport={exportExcel} onImport={importExcel} onRestore={restoreSupplied} onLoadExample={loadExample} />
            <Tabs items={TAB_ITEMS} value={activeId} onChange={setActiveId} idPrefix={ID_PREFIX} label="Exercise parts" />
          </div>
        }
      />
      <main>
        <Container>
          {notice && (
            <div
              role={notice.kind === 'error' ? 'alert' : 'status'}
              className={`mt-4 flex items-start justify-between gap-4 rounded-field border px-4 py-3 text-ui ${notice.kind === 'error' ? 'border-2 border-orange-strong bg-white text-ink' : 'border-line bg-white text-ink'}`}
            >
              <ul className="space-y-0.5">
                {notice.lines.slice(0, MAX_LINES).map((line) => <li key={line}>{line}</li>)}
                {notice.lines.length > MAX_LINES && <li className="text-gray-600">and {notice.lines.length - MAX_LINES} more.</li>}
              </ul>
              <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss message" className="cursor-pointer border-0 bg-transparent p-0 text-ui font-semibold underline underline-offset-2">Dismiss</button>
            </div>
          )}
          <div role="tabpanel" id={panelId(ID_PREFIX, part.id)} aria-labelledby={tabId(ID_PREFIX, part.id)}>
            <Section space="sm">
              {part.id === 'services'
                ? <ServiceConfig key={dataVersion} state={services} setState={setServices} />
                : <UsageEditor key={dataVersion} store={usageStore} />}
            </Section>
          </div>
        </Container>
      </main>
    </>
  )
}
