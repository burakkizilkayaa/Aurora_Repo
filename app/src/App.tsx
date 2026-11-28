import { useState } from 'react'
import { ServiceConfig } from './parts/ServiceConfig'
import { UsageEditor } from './parts/UsageEditor'
import { Container, Section, SiteHeader, Tabs, panelId, tabId, type TabItem } from './ui'

const ID_PREFIX = 'part'

const PARTS = [
  {
    id: 'services',
    label: 'Part 1 · Services',
    eyebrow: 'Part 1',
    title: 'Service configuration, January–December 2027',
    intro: 'Set availability, capacity and price per month. Custom values are highlighted; everything else follows the default.',
  },
  {
    id: 'usage',
    label: 'Part 2 · Usage profile',
    eyebrow: 'Part 2',
    title: 'Expected-usage profile, 5–18 April 2027 (UTC)',
    intro: 'Hourly values from three daily patterns. Choose the scope of a change, preview it, then apply.',
  },
] as const

const TAB_ITEMS: TabItem[] = PARTS.map(({ id, label }) => ({ id, label }))

export const App = () => {
  const [activeId, setActiveId] = useState<string>(PARTS[0].id)
  const part = PARTS.find((p) => p.id === activeId) ?? PARTS[0]

  return (
    <>
      <SiteHeader
        band="Interaction design exercise · fictional workspace tool"
        title="Shared-workspace planning tool"
        nav={<Tabs items={TAB_ITEMS} value={activeId} onChange={setActiveId} idPrefix={ID_PREFIX} label="Exercise parts" />}
      />
      <main>
        <Container>
          <div role="tabpanel" id={panelId(ID_PREFIX, part.id)} aria-labelledby={tabId(ID_PREFIX, part.id)}>
            <Section eyebrow={part.eyebrow} title={part.title} intro={part.intro}>
              {part.id === 'services' ? <ServiceConfig /> : <UsageEditor />}
            </Section>
          </div>
        </Container>
      </main>
    </>
  )
}
