# Aurora UX Exercise: Shared-workspace planning tool

React prototype for the Senior UX Designer exercise in `../Project_Brief/Candidate-brief.md`. It is fictional assessment work with two parts in one app (two tabs).

## Run

```
npm install
npm run dev      # start the prototype
npm test         # model tests (Vitest)
npm run build    # type-check and production build
```

Stack: Vite, React, TypeScript, Tailwind CSS.

## What is in it

**Part 1, Service configuration** (`src/parts/ServiceConfig.tsx`)
- Month grid (Jan–Dec 2027) with Available, Capacity and Price rows for Desk bookings and Event space. Visitor access is shown as unchanged in a slim one-line row under the service cards. Each card shows a status badge, an "n of 12 months open" count and a Turn all on/off shortcut (`src/parts/ServiceCard.tsx`).
- Availability is a row of switches (Shift-click for a range). Capacity and price are editable fields: type to set one month, Esc cancels, invalid values are rejected with a message.
- Custom values are highlighted yellow; defaults are plain white; months that are off keep their values in dashed grey fields ("Kept while off").
- Clicking a capacity/price field only edits that month and clears any earlier selection. Dragging across fields of one row, clicking the Capacity or Price row label (all 12 months), or Shift or Ctrl/⌘ in a field selects a range or several months, focus jumps to an edit panel inside that service card, which sets one value for all of them.
- "Reset to default" in that panel removes only the selected setting for the selected months.
- "Reset values (n custom)" in a card header removes every custom capacity and price of that service at once (availability is untouched). It is disabled when nothing is custom, and an "n custom values removed. Undo" line restores them until the next edit.
- With a Price selection the edit panel has a second mode, "Increase by %", for inflation-style changes. It shows a preview ("Jan £10 → £10.30"), applies the percentage to every selected month including months that are off, rounds to pence, and skips months with no price (never treated as £0). Negative values lower prices; the result cannot go below £0. An "n prices changed by +3%. Undo" line follows.
- Each service card shows a price summary (min–max, average over open months that have a price) and a "Price trend" step line (a dot per open priced month, yellow fill for custom and white for default, the value labelled only where it changes; the line breaks at closed or unpriced months). Both come only from the entered data: closed or unpriced months are left out and never counted as £0. No revenue or profit figures, because the brief gives no demand or cost data.
- Event space shows "Needs price" while it is on without a price. Not set is not £0.
- Part 1 opens on the starting configuration from the brief: Desk bookings on all year at 100% and £10, Event space off all year at 60% with no price, Visitor access on all year. Part 1 is kept in the app (it survives tab changes) and in the browser (it survives a reload). The Task 1 worked example is not preloaded; it is the exercise.
- **Export Excel / Import Excel / Restore start** in the header cover both parts (see Data).
- The service cards work like radio buttons: one is open, the others show a one-line summary (status, price range, months open). Opening one collapses the other with a short height animation (none if the system asks for reduced motion). The open card cannot be collapsed to nothing, and the collapsed body is `inert` so it cannot be tabbed into.
- Each open card ends with a written **Check**: when the service is open and, for capacity and price, each run of months with its value and whether it is a default or a custom value ("100% default Mar–May · 60% custom Jun–Aug · 100% default Sep–Oct"). It says the same as the grid so the supplied setup can be checked line by line; closed months are left out, and an off service says its values are kept. **Task 1 example** in the header loads the brief's Task 1 setup into Part 1 (after a confirmation); `src/parts/tasks.test.ts` checks Task 1, Task 2 and the rules in the brief against the model.

**Part 2, Usage profile editor** (`src/parts/UsageEditor.tsx`)
- Weekday, weekend and holiday patterns with their assigned days, a 14-day hourly overview and a day detail view, all reading the same values.
- Edit scope is explicit: only the selected slots, or every day of the same pattern at those hours.
- Preview before applying. Existing exceptions are never replaced silently; replacing one needs an explicit checkbox.
- Values outside 0–100 are rejected and nothing changes. Undo reverts only the last change.
- "Paste / import…" is a disabled placeholder; no import flow is designed.

## Model

Pure logic, independent of the UI:
- `src/model/services.ts`: defaults, per-month overrides, readiness check.
- `src/model/usage.ts`: precedence is pattern, then range edit, then single-slot exception. Holiday dates override weekday/weekend.

## Data

- `src/daily-usage-template.csv`: the three daily patterns.
- `src/usage-profile-start.csv`: the 336 effective starting values.

Both are copies of the files in `../Project_Brief/`. On first load they are seeded into a browser database (IndexedDB, `aurora-usage`, see `src/model/usageDb.ts`):

| Store | Content |
|---|---|
| `patterns` | weekday, weekend and holiday values (24 hourly rows each), from the template |
| `start_profile` | the 336 dated starting values, from the start profile |
| `edits` | the manager's saved edits (range edits, exceptions, pattern changes) |

The two files are never added together. The existing 12 April 12:00 = 25% exception is derived as the slot where the start profile differs from its daily pattern. Edits are saved as you make them and come back after a reload; **Reset profile** deletes the saved edits and returns to the seeded starting profile. If the browser blocks storage, the editor keeps working in memory and says so. The undo history is not persisted across reloads. `src/model/usageDb.test.ts` checks the seed (one derived exception, no double application, same result as the in-memory starting state).

### Excel export and import

**Export Excel** downloads `workspace-planning-data.xlsx` with the current state of both parts. **Import Excel** reads such a file and replaces the data; **Restore start** returns both parts to the brief's starting data (after a confirmation). Code: `src/data/workbook.ts` (exceljs, loaded only when used), tests in `src/data/workbook.test.ts`.

| Sheet | Columns | Used for |
|---|---|---|
| `Services` | `service`, `month`, `available` (Yes/No), `capacity_pct`, `price_gbp`, plus reference columns `default_*` | Part 1, 24 rows (2 services × 12 months) |
| `Patterns` | `hour_utc`, `weekday_usage_pct`, `weekend_usage_pct`, `holiday_usage_pct` | Part 2, same as `daily-usage-template.csv` |
| `Start profile` | `timestamp_utc`, `usage_pct` | Part 2, 336 rows, same as `usage-profile-start.csv` |

Rules:
- A value equal to the default imports as the default; any other value becomes a custom value. An empty `price_gbp` means "not set" (never £0).
- `Patterns` and `Start profile` are imported together and become the new baseline: saved edits are cleared and **Reset profile** returns to the imported baseline. A start value that differs from its pattern becomes an exception.
- Export writes the current effective profile into `Start profile` (range edits and exceptions are flattened), so exporting and importing again gives the same result.
- Everything is checked before anything is applied: wrong service or month, missing rows, `available` not Yes/No, capacity outside 0–100, negative price, usage outside 0–100, wrong timestamps. Errors name the sheet and row, and nothing is imported.
- The stored supplied data refreshes itself when the CSV files change; imported data is never overwritten by that.

## Design system

The visual language (colours, type, layout, component shapes) is modelled on the public auroraer.com website. This is a style reference only: no logo, brand name, images or site copy are used, and the browser tab title stays "Workspace planning tool". Fonts come from the `@fontsource` npm packages, not from the site.

Tokens live in `src/index.css` under `@theme`, so Tailwind exposes them as utilities (`bg-brand`, `text-gray-600`, `rounded-card`, `shadow-card`).

| Group | Tokens |
|---|---|
| Brand | `brand` #ffcc00, `brand-shade` #ffd940, `brand-light` #ffe57f, `brand-tint` #fff2bf, `brand-vanilla` #fff9df |
| Neutrals | `ink` #1d1d1d, `ink-soft` #2c2c2c, `ink-muted` #3c3c3c, `gray-600` #6d6d6c, `gray-400` #9d9d9d, `gray-300` #cecece, `gray-200` #e5e5e5, `gray-100` #f7f7f7, `line` #e7e7e5 |
| Accents | `teal` #288184, `green` #00be86, `orange` #ee791a, `orange-strong` #c75a00, `royal` #0069b4 |
| Type | Headings Inter 600 (line-height 1.2), body Lato 400. The app uses three sizes: **16px** for headings (page, card and service titles, pattern names), **14px** for everything you read or operate (labels, row names, field values, buttons, summaries, month names), **12px** for secondary text (hints, notes, badges, bar values, units). The larger site sizes (display 90, h1 52, h2 32, lead 24, body 18) stay in the token scale as reference only |
| Shape | Radius: small 8px, medium 12px, card 20px, pill 50px; `btn` 8px; `field` 10px (inputs and note bars). Shadow: card `0 4px 30px rgba(0,0,0,.1)` |
| Layout | Container 1170px (page) or 1280px (wide), page surface `gray-100`, white cards with 30px padding (20px on small screens), section spacing 20 / 40 / 60px |

**Colour roles in the two screens**
- Yellow tint with a dark border: a customised value or a selected hour. White: a default value. Grey: a pattern value. Dashed grey: a value kept while its month is off.
- Teal: an "on" switch (and a range edit in Part 2).
- Teal: a range edit. `orange-strong`: an exception, and "Not set". Dashed outline: a preview or a missing value.
- Yellow is only ever paired with black text. `orange-strong` (4.3:1 on white) is used instead of `orange` (2.8:1) for text, borders and chart marks.

**Components** (`src/ui/`, exported from `src/ui/index.ts`)

| Component | Purpose |
|---|---|
| `Button` | Variants `dark`, `yellow`, `white`, `outline`; sizes `md` (46px high) and `sm` (38px high, 15px text) |
| `Badge` | Status pill: `neutral`, `success`, `warning`, `danger`, `info`; optional leading icon (check mark for "Ready") |
| `CheckIcon`, `InfoIcon` | Small inline SVG icons |
| `Tag` | Legend entry with a colour swatch (optionally dashed) |
| `Field` | Labelled input with hint and error; wires `aria-invalid` and `aria-describedby` |
| `Card` | Panel with optional 16px title, action slot and soft shadow; 30px padding |
| `Container`, `Section` | Page width and sections |
| `Tabs` | Accessible tablist with arrow-key navigation |
| `SiteHeader` | Sticky yellow bar with the page title (16px, black), an optional one-line subtitle (14px) and the tabs (black underline on the active tab) |

All variants are shown on one page: run `npm run dev` and open `/ui-preview.html`.

**Service card pattern** (`src/parts/ServiceCard.tsx`, used for Desk bookings and Event space)

One row per setting, one column per month, so every value sits at the intersection of "what" and "when".
- Header: title, status badge, subtitle on the left; "n of 12 months open" and a Turn all on/off button on the right.
- Grid: a 148px label column (bold title plus a grey hint such as "% of desks bookable") and twelve month columns at least 78px wide. Rows are separated by hairlines.
- Availability: a 48 × 20px switch (teal when on, grey when off) with a 14px knob.
- Capacity and price: 70 × 38px fields, 10px radius, value right-aligned next to its unit ("100 %" or "£ 10"). Default is white, custom is yellow, "Not set" is dashed orange, and a field in an off month is dashed grey but keeps its value.
- Footer note bar: an info icon and one sentence explaining that turning a month off keeps its values, plus the "Kept while off" key.
- The grid has a minimum width of about 1090px and scrolls horizontally inside the card on narrow screens.

**Checked:** text and graphic colour pairs were measured against WCAG contrast thresholds, and both screens were checked at 1280, 900 and 390px with no horizontal page scroll. At 390px the month grid and the hourly views scroll inside their cards. Known gaps: the selected-tab underline, the light field borders (`gray-300`, 1.6:1) and the grey "off" switch (1.6:1, with a 1px `gray-400` ring) are low contrast on their own; the on/off state is also carried by the knob position, `aria-checked` and the month label colour. The exception bars rely on the printed value and `aria-label` as well as colour.

## Status

Not yet done: written annotations required by the brief (decisions and trade-offs, alternative model, reusable pattern, validation plan, checks) and the choice of which part is the single fully resolved view.

---

# Appendix: Original candidate brief

> Copied verbatim from `Project_Brief/Candidate-brief.md` (headings demoted one level).

## Senior UX Designer — Interaction Design & Workflows

### 1. Candidate brief

Aurora Energy Research builds software that helps people explore complex choices and make informed decisions. Across our products, similar jobs can acquire different forms, controls and upload processes. We want to make these experiences easier to learn and use, without removing the flexibility people need.

For this exercise, use a fictional **shared-workspace planning tool**. A workspace manager plans which services are available and edits an expected-usage profile. All the context and data you need are below. **No energy, property-management or financial expertise is required.** You are designing how people express and revise their intentions—not deciding which business plan is best.

#### The challenge

Design two bounded parts of a desktop experience:
1. **Design a service-configuration interface:** let the manager set and revise service availability, capacity and prices over time through a coherent workflow—not separate special-case forms.
2. **Design a time-series editor:** let the manager understand and precisely edit repeated patterns, changing shapes and date-specific exceptions through intuitive interactions.

**The aim is to reduce repeated decisions and actions while keeping scope and consequences clear.** Explore beyond the obvious where it helps. Novelty is valuable only when the result is easier to understand or use; a well-judged familiar pattern can be equally strong. Do not optimise for the fewest clicks at the expense of clarity or control.

These are two parts of **one three-hour exercise**, not three hours per part. They share a product context, but you do not need to join them into an end-to-end product or force both into the same editor.

#### Timebox and approach

**Three hours total, including reading and packaging. Stop at the limit.** Suggested allocation:

| Activity | Minutes |
|---|---:|
| Read the brief and supplied examples | 15 |
| Part 1: explore and resolve the service-setting interaction | 70 |
| Part 2: explore and resolve the time-series interaction | 70 |
| Add focused notes, check and package | 25 |
| **Total** | **180** |

Explore possible approaches before choosing a direction. **For one part, show a materially different interaction model you considered and why you chose your final direction**—not just a different layout. If a reference or analogy influenced you, explain what you borrowed and where it stops being useful. A rough sketch or annotation is sufficient; no additional polished alternative or fixed screen count is required.

**One visually resolved view across the whole submission is sufficient.** Choose either part for that view. Both parts must communicate the key actions and their results; supporting states can be annotated wireframes, sketches or short interaction sequences. A working prototype is welcome, not required. Do not produce two polished mini-products.

#### Part 1 — Design a flexible service-configuration interface

A shared workspace offers services such as desk bookings and event-space hire. Its manager decides which services are available, how much booking capacity to offer and what to charge. These settings may stay the same throughout the year or change at different times.

**Your task is to design the desktop interface the manager uses to configure and revise these settings for January–December 2027, at monthly precision.** Bring the related settings into a coherent workflow without making simple cases feel advanced.

**Design for flexible configurations, not just the example below.** Within the rules and editable settings provided, the manager should be able to:
- Turn an editable service on or off for any month or combination of months, including separate periods of availability.
- Keep capacity and price constant or set different values for different months or month ranges, independently of each other and of availability.
- Keep supplied defaults, replace them for selected months, and later remove a particular customisation without disturbing other settings.

The table defines the services and settings in scope. The worked example gives you a concrete configuration to demonstrate through your interface; its dates and values must not be hard-coded choices or the only supported arrangement.

##### Services and starting configuration

| Service        | Starting availability            | Booking capacity           | Price per booking         | What the manager may change                                                       |
| -------------- | -------------------------------- | -------------------------- | ------------------------- | --------------------------------------------------------------------------------- |
| Visitor access | On throughout the year; required | Not applicable             | Not applicable            | Nothing for this exercise                                                         |
| Desk bookings  | On throughout the year           | **100%**, supplied default | **£10**, supplied default | Availability, capacity and price; values may stay constant or change by month     |
| Event space    | Off throughout the year          | **60%**, supplied default  | **Not set**; no default   | Availability, capacity and price; a price is required whenever this service is on |

**Booking capacity** means the share of that service's spaces made available for bookings. Services have separate capacities; percentages do not need to add up across services. A supplied default is the value used unless the manager chooses a replacement. Defaults themselves are not edited in this exercise.

##### Task 1 — Configure and check the supplied setup

- **Desk bookings:** on from **March through October**, off otherwise. Use **60% capacity in June–August**, retaining the **100% default** in the other active months. Use the **£10 default price through June**, then **£12 from July through October**.
- **Event space:** on from **April through September**, off otherwise. Set its required price to **£40 per booking** and leave capacity at its **60% default**.
- **Visitor access:** remains on and unchanged.

##### Task 2 — Revise one setting without disturbing the rest

Show how the manager **removes only the Desk bookings capacity customisation**, returning June–August to the 100% default without changing availability, custom pricing or the other services.

For both tasks, make **what applies, when it applies and whether it comes from a default or a customisation** understandable. The submission checklist below specifies what to show; other valid configurations can be explained with annotations.

##### Rules and boundaries

- Month ranges include both named months. Changes to one service or setting do not silently change another.
- Capacity is 0–100%; prices are non-negative numbers. **Not set is not £0**: Event space cannot be considered ready while it is on without a price.
- Off means the service is inactive, not that all its values become zero. Turning it off need not discard settings that will be useful if it is turned on again.
- Availability, capacity and price can change independently. A single whole-service choice must not force them to share the same schedule.
- Choose the representation yourself. A timeline, calendar, table, form, rules view or another approach is not required or preferred.
- No separate screen for defining service types or changing supplied defaults, financial calculation, booking journey, file-import flow or support for additional services is required.

#### Part 2 — Design a flexible time-series editor

The workspace manager plans how much the workspace is likely to be used at different times. Their **expected-usage profile** records the percentage of capacity expected to be in use each hour—a time series of dated values. It is independent of Part 1's service settings; no calculation or connection between the interfaces is required.

**Your task is to design the desktop editor the manager uses to understand and revise this profile without inspecting or editing hundreds of rows individually.** It must make repeated patterns easy to work with while allowing different shapes and precise exceptions.

**Design for flexible edits, not just the example below.** Within the supplied period, hourly resolution and 0–100% limits, the manager should be able to:
- Change a repeated weekday, weekend or holiday pattern across the days it applies to, without changing the other patterns.
- Change the shape or values over a selected dated range without changing other days.
- Set or change an individual dated value, including an exception to a broader pattern.
- Understand the overall pattern, inspect exact values and check the scope and result of a change.

**Choose the interaction approach yourself.** Numeric input, direct curve manipulation, a combination or another approach are all possible—not required features or preferred answers. Reduce effort while retaining precision and clear scope. Support other valid values, ranges and shapes, not only the supplied rising segment.

Assume the starting profile below is already loaded. Briefly indicate where a user could bring in or paste a prepared dataset, but **do not design an upload wizard, import mapping or automatic pattern detection**. Focus on the editing interface.

##### Starting profile for the worked example

- Period: **5–18 April 2027**, inclusive: **14 days and 336 hourly values**.
- All times are **UTC**. Each timestamp labels the start of a one-hour slot. Time-zone conversion and daylight-saving behaviour are out of scope.
- Values are expected usage from **0–100%**, not probabilities. Zero is a genuine value.
- The starting profile combines **three representative daily patterns**:

| Daily time range | Weekday usage | Weekend usage | Short-holiday usage |
|---|---:|---:|---:|
| 00:00–07:00 | 0% | 0% | 0% |
| 07:00–09:00 | 20% | 0% | 0% |
| 09:00–12:00 | 60% | 30% | 10% |
| 12:00–14:00 | 40% | 50% | 20% |
| 14:00–18:00 | 80% | 40% | 10% |
| 18:00–22:00 | 30% | 10% | 0% |
| 22:00–24:00 | 0% | 0% | 0% |

Apply them using this supplied calendar:
- **Weekday:** repeats Monday–Friday, except during the holiday period.
- **Weekend:** repeats Saturday–Sunday, except during the holiday period.
- **Short holiday:** repeats on **9–11 April inclusive**, a fictional three-day bank-holiday break for this exercise. It replaces the usual weekday/weekend pattern on those dates; it is not added to it. These are supplied exercise dates, not a real public-holiday calendar.

Within this fortnight, the weekday pattern applies on **5–8 and 12–16 April**, the weekend pattern on **17–18 April**, and the holiday pattern on **9–11 April**. The holiday period deliberately includes both a weekday and a weekend.

The **daily time ranges in the table** include their start and exclude their end: 07:00–09:00 covers the 07:00 and 08:00 slots. 24:00 means the end of that day. The calendar date ranges above include both named dates.

There is one **existing individual-value exception**: **Monday 12 April at 12:00 is 25%**, rather than the weekday pattern's 40%. It applies only to that one-hour slot, not every weekday at noon.

##### Worked example — demonstrate your editor

Demonstrate these **two tasks on different days**, in order:
1. **Rising segment — Tuesday 13 April:** change the **seven hourly values starting at 09:00 through 15:00 inclusive** to **20, 30, 40, 50, 60, 70, 80%**, respectively. Show how the manager makes the change, understands its scope and previews the result. The values are supplied; no formula calculation is required. Only this range changes; the existing 12 April exception stays untouched.
2. **Single-slot exception — Monday 12 April:** change the existing **12:00 exception from 25% to 65%**. Show how the manager targets only this slot—not every weekday at noon—and checks the result. Preserve the 13 April rising segment.

Make the date, hourly scope and results clear for both tasks. Use the same or different interaction approaches, explaining your choice. This is one editor, not two designs. All unrelated values must remain unchanged.

The expected results are supplied as a check, not an additional calculation task:

| Date, UTC | 09:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
|---|---:|---:|---:|---:|---:|---:|---:|
| 13 April — after the rising-segment edit | 20% | 30% | 40% | 50% | 60% | 70% | 80% |
| 12 April — after the single-slot edit | 60% | 60% | 60% | **65%** | 40% | 80% | 80% |

Make the **weekday, weekend and holiday patterns and their assigned days** understandable. Annotations may explain repeated-pattern editing and other valid variations; no additional worked edits or datasets are required.

Annotate how the manager **undoes the last single-slot change** without undoing the rising segment, and how the interface prevents or handles an invalid value such as **120%**. No separate polished error or undo screens are required.

##### Rules and boundaries

- First determine the applicable daily pattern: the holiday pattern overrides the usual weekday/weekend pattern on the supplied holiday dates. A dated range edit then overrides that daily pattern, while an individual-value exception takes precedence over the range edit. Existing exceptions are not silently removed; replacing one would require an explicit choice.
- Any views or editing methods you provide must operate on **the same underlying values**. Moving between them must not resample or alter the data. A numeric table, curve view, separate editing modes or particular gesture is not required; the chosen approach must still make precise changes achievable and their results understandable.
- The fixed data resolution is hourly. You may choose how users navigate or view a day or the fortnight; no granularity selector is required.
- If you show a line between points, it must not imply additional observations. No mathematical modelling, free-form formula language, interpolation engine or spreadsheet implementation is expected.
- Use one editor for **one combined time series with three daily patterns**. The patterns and calendar assignments are loaded. No holiday-calendar setup/integration, empty/loading/import-mapping flows, multi-region or multiple independent time-series management, or implemented calculation engine is required.

#### Explain and check — shared across both parts

Use short annotations alongside your designs, not a separate report. Provide these **once across the submission**, except the trade-off for each part:
- **Decisions:** explain what complexity you removed, what control you preserved and one important trade-off in each part. Include the alternative-model comparison requested above.
- **Reusable reasoning:** choose one pattern worth sharing. State when to use it, when not to use it, and one behaviour that must remain true wherever it is used—and why. No component specification, additional dataset or knowledge of Aurora's design system is required.
- **Customer value and validation:** for one part, define a first successful use and one observable sign that the design helped the manager. Choose a consequential assumption and a user task to test it; name a misunderstanding or unintended consequence that would make you reconsider. Propose the check; do not conduct research or invent results.
- **Checks and tools:** note one thing you checked or corrected. If you used AI, explain where it helped and how you verified the result; no prompt log is required.

#### Tools and submission

**AI is encouraged** for exploration, prototyping and critique, alongside sketches, Figma, spreadsheets or code. Use only supplied or otherwise shareable material and remain responsible for the result. No paid tool, code, deployment or private Aurora access is required. Traditional methods are equally acceptable.

##### Submission checklist

Submit a viewable link or PDF covering the following. **Rows describe evidence, not required screens**: one view or sequence may cover several rows.

| Item | What to include |
|---|---|
| **Part 1 · Task 1: configure** | One configuration-interface design showing how Desk bookings are set up and how the full supplied setup is checked. Event space operations may be annotated; show Visitor access as unchanged. |
| **Part 1 · Task 2: revise** | The capacity-reset action and resulting state, making clear which settings stay unchanged. |
| **Part 2 · Task 1: range edit** | One editor showing the daily patterns and assigned days, the selected 13 April range, the change interaction, preview and applied result. |
| **Part 2 · Task 2: single-slot edit** | The same editor targeting 12 April noon, the change interaction and result; annotate undo and invalid-value handling. |
| **Shared evidence** | The four short notes above, including one alternative-model comparison across either part. |

**Resolve one view visually across the whole submission.** Other evidence can be annotated wireframes, sketches or interaction sequences. No working code or prototype is required; if code needs setup, include screenshots.

We will discuss your submission in a **60-minute walkthrough**, including a brief discussion of relevant past work on reframing, reuse or delivery. Existing portfolio material or an anonymised verbal example is sufficient—no new case study or live redesign. The invitation will confirm timing and a contact for questions or reasonable adjustments. This is fictional assessment work, not unpaid product delivery.

#### What we are looking for

- Clear mental models that make complex intentions easier to express and revise.
- Coherent treatment of similar workflows without forcing different jobs into one unsuitable pattern.
- Precise, understandable scope, defaults, exceptions and consequences.
- Discoverable interactions, useful feedback, accessible alternatives and recovery.
- Deliberate visual hierarchy and appropriate prototyping fidelity.
- Reasoned alternatives, customer-value judgement and a focused validation approach.

---

### 2. Optional data files

**The tables and instructions above are sufficient. Skip these files if you do not need them.** They are convenience inputs for prototyping, not extra requirements.

Extract the ZIP before opening its files. The two CSVs sit alongside this brief and can be opened in a spreadsheet or text editor.

- [`daily-usage-template.csv`](daily-usage-template.csv): the three daily patterns as 24 hourly rows. `hour_utc` is the start hour; `weekday_usage_pct`, `weekend_usage_pct` and `holiday_usage_pct` give the corresponding percentages from 0–100. Apply the calendar assignments above when choosing a column for a date.
- [`usage-profile-start.csv`](usage-profile-start.csv): all 336 dated hourly rows, with the weekday/weekend/holiday patterns already applied to their assigned dates and the existing **12 April 12:00 = 25%** exception already applied. `timestamp_utc` uses ISO 8601 UTC timestamps; `usage_pct` contains the effective starting value.

Both files are fictional. The full CSV contains effective values, not a prescribed rule-storage format. The brief supplies the daily patterns, calendar assignments and individual exception; you do not need to infer rules from an arbitrary uploaded file. Do not use both files as additive data or apply the holiday pattern or 25% exception twice.

The files describe the starting state, **not the requested final edit**. There are no missing values. No real client data or source screenshots are included.
