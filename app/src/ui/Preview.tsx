import { useState } from 'react'
import { Badge, Button, Field, Tag, type BadgeTone, type ButtonVariant } from './index'

const BUTTONS: ButtonVariant[] = ['dark', 'yellow', 'white', 'outline']
const BADGES: BadgeTone[] = ['neutral', 'success', 'warning', 'danger', 'info']

export const Preview = () => {
  const [value, setValue] = useState('120')
  const error = Number(value) > 100 ? 'Usage must be between 0% and 100%.' : null

  return (
    <main className="mx-auto max-w-[var(--container-page)] space-y-10 p-8">
      <h1 className="text-h2">UI kit preview (step 2)</h1>

      <section className="space-y-3">
        <h2 className="text-lead">Button</h2>
        <div className="flex flex-wrap gap-3">
          {BUTTONS.map((v) => <Button key={v} variant={v}>{v}</Button>)}
        </div>
        <div className="flex flex-wrap gap-3">
          {BUTTONS.map((v) => <Button key={v} variant={v} size="sm">{v} small</Button>)}
          <Button variant="yellow" disabled>disabled</Button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lead">Badge</h2>
        <div className="flex flex-wrap gap-3">
          {BADGES.map((t) => <Badge key={t} tone={t}>{t === 'success' ? 'Ready' : t === 'warning' ? 'Needs price' : t}</Badge>)}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lead">Tag (legend)</h2>
        <div className="flex flex-wrap gap-3">
          <Tag label="Default" swatch="#9d9d9d" />
          <Tag label="Custom" swatch="#ffcc00" />
          <Tag label="Range edit" swatch="#288184" />
          <Tag label="Exception" swatch="#ee791a" />
          <Tag label="Preview" swatch="#1d1d1d" dashed />
        </div>
      </section>

      <section className="grid max-w-xl gap-6 md:grid-cols-2">
        <Field label="Capacity (%)" hint="0 to 100" defaultValue="60" />
        <Field label="New value, %" value={value} onChange={(e) => setValue(e.target.value)} error={error} />
      </section>
    </main>
  )
}
