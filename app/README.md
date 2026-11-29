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


## Share it as a link

**Live prototype:** https://serene-paprenjak-ddd869.netlify.app (sign in with `Burak` / `123`; works on desktop and on a phone).

`npm run build` writes the finished prototype to `dist/` (about 1.6 MB, not committed). It uses relative paths (`base: './'` in `vite.config.ts`), so the folder works from any address or sub-folder, and the Excel code loads only when it is used.

**Connect the repository once, then every push publishes itself.** Both services are free and work with a private repository.

- **Netlify:** app.netlify.com → *Add new site* → *Import an existing project* → GitHub → choose `Aurora_Repo` (the repository is public). Set **Base directory** to `app`; the build command (`npm run build`), the publish folder (`dist`) and Node 22 come from `app/netlify.toml`. After the first deploy, *Site configuration → Change site name* gives a readable address which is how the live link above was named.
- **Vercel:** vercel.com → *Add New → Project* → import `Aurora_Repo` → set **Root Directory** to `app` (Vite is detected automatically) → *Deploy*.
- **No account, one time:** run `npm run build`, then drag the `dist` folder onto app.netlify.com/drop, or zip it and send it.

**More prototypes:** put each in its own folder next to `app/` (its own `package.json` and `netlify.toml`) and connect it as another site with that folder as the base directory. Each one gets its own link and its own deploys.

**Things to know before sharing a link**
- Anyone who has the address can open it. The page asks search engines not to list it (`noindex`), but that is not protection. Password protection is a paid feature on both services; otherwise share the zip.
- The sign-in screen is a demo gate (see below), not security.
- The built site contains only the app and the fictional data (including the two CSV seed files); the brief and these notes are not part of it. Do not put real data in a shared prototype.

## Sign-in

The app **opens on the main screen**, already signed in as Burak. **Sign out** (top right) leads to the sign-in screen: user name `Burak`, password `123` (the user name ignores case) signs back in. A sign-out is remembered for the browser tab (`sessionStorage`), so reloading after it still shows the sign-in screen, and opening the app in a new tab starts on the main screen again. Nothing in the workspace (including its browser storage) is opened while signed out. **This is a demo gate, not security:** the credentials are in the front-end code (`src/parts/auth.ts`) and can be read in the page source. A real product needs a server, hashed passwords and per-user data.
## What is in it

**Part 1, Service configuration** (`src/parts/ServiceConfig.tsx`)
- Month grid (Jan–Dec 2027) with Available, Capacity and Price rows for Desk bookings and Event space. Visitor access is shown as unchanged in a slim one-line row under the service cards. Each card shows a status badge, an "n of 12 months open" count and a Turn all on/off shortcut (`src/parts/ServiceCard.tsx`).
- Availability is a row of checkboxes, each next to its month name, so the month header and the availability control are one row (Shift-click for a range). Capacity and price are editable fields: type to set one month, Esc cancels, invalid values are rejected with a message.
- Custom values are highlighted yellow; defaults are plain white; months that are off keep their values in dashed grey fields ("Kept while off").
- Clicking a capacity/price field only edits that month and clears any earlier selection. Dragging across fields of one row, clicking the Capacity or Price row label (all 12 months), or Shift or Ctrl/⌘ in a field selects a range or several months, focus jumps to an edit panel inside that service card, which sets one value for all of them.
- "Reset to default" in that panel removes only the selected setting for the selected months (Task 2). The card then says exactly what happened and what stayed: "Desk bookings capacity: 3 custom values removed. Jun–Aug back to the 100% default. Availability, price and Event space are unchanged.", with Undo.
- "Reset values (n custom)" in a card header removes every custom capacity and price of that service at once (availability is untouched). It is disabled when nothing is custom, and an "n custom values removed. Undo" line restores them until the next edit.
- With a Price selection the edit panel has a second mode, "Increase by %", for inflation-style changes. It shows a preview ("Jan £10 → £10.30"), applies the percentage to every selected month including months that are off, rounds to pence, and skips months with no price (never treated as £0). Negative values lower prices; the result cannot go below £0. An "n prices changed by +3%. Undo" line follows.
- Each service card shows a price summary (min–max, average over open months that have a price) and a "Price trend" step line (a dot per open priced month, yellow fill for custom and white for default, the value labelled only where it changes; the line breaks at closed or unpriced months). Both come only from the entered data: closed or unpriced months are left out and never counted as £0. No revenue or profit figures, because the brief gives no demand or cost data.
- Event space shows "Needs price" while it is on without a price. Not set is not £0.
- Part 1 opens on the starting configuration from the brief: Desk bookings on all year at 100% and £10, Event space off all year at 60% with no price, Visitor access on all year. Part 1 is kept in the app (it survives tab changes) and in the browser (it survives a reload). The Task 1 worked example is not preloaded; it is the exercise.
- Two small icon buttons in the header, **Export Excel** and **Import Excel**, next to the user name, cover both parts (see Data) and are available on both screens. There is no reset or example-loader button; Part 1 can be returned to its starting values with the per-card reset and the Task 1 example can be built by hand or imported.
- The service cards work like radio buttons: one is open, the others show a one-line summary (status, price range, months open). Opening one collapses the other with a short height animation (none if the system asks for reduced motion). The page also scrolls so the first card sits just under the header, which keeps the collapsed card above the opened one in view. The open card cannot be collapsed to nothing, and the collapsed body is `inert` so it cannot be tabbed into.
- **The edit panel is one row:** which setting and months ("Desk bookings · Price · Jan–Dec"), for prices a Set value / Increase by % switch, one value box, and on the right the actions Reset to default (n custom), Apply and Done. Errors and the percentage preview appear as one line under the row; there is no separate explanation line (the notice after a reset says what stayed unchanged).
- A collapsed card also shows a **year at a glance**: twelve small bars, one per month, as tall as that month's price (yellow = custom price, teal = default price, dashed = closed or not priced), with month initials under them. It sits next to "n of 12 months open", so the shape of the year is readable without opening the card.
- **Fits one screen.** The service cards use a dense vertical rhythm (tighter card padding, 34px fields, shorter price trend, compact Check block), so with Desk bookings open, Event space (collapsed) and Visitor access are in view without scrolling on a 780px-high window (the three cards end at 706px). Only while a selection panel or an undo line is showing does the page grow beyond one screen.
- Each open card ends with a written **Check**: when the service is open and, for capacity and price, each run of months with its value and whether it is a default or a custom value ("100% default Mar–May · 60% custom Jun–Aug · 100% default Sep–Oct"). It says the same as the grid so the supplied setup can be checked line by line; closed months are left out, and an off service says its values are kept. `src/parts/tasks.test.ts` checks Task 1, Task 2 and the rules in the brief against the model.

**Part 2, Usage profile editor** (`src/parts/UsageEditor.tsx`)
- Weekday, weekend and holiday patterns with their assigned days, a 14-day hourly overview and a day detail view, all reading the same values.
- The hourly map is a real table (`<table>`, with a caption, column and row headers): grey header cells (Day, Pattern, then the hours), a day name and its pattern at the start of each row, and one bordered cell per hour with square corners, like the bordered grid sketch. **Colour codes the usage** in the four bands of the usage filter and the legend in the card header: 0% plain, 1–29% light teal, 30–59% mid teal, 60–100% dark teal (ink on the light bands is 9.7–14.4:1, white on dark teal 4.6:1). **Yellow marks a value the manager changed** (orange dot = exception, teal bar = range edit), a dashed outline is the new value in a preview (in its own band colour), and a dark ring is the selection. Day and pattern cells alternate white and grey. By default it shows 07:00–21:00 and says that the other hours are 0% on every day; it widens by itself as soon as a value above 0% appears outside that range, and the Hours filter (or "All 24 hours") overrides it.
- One column, like Part 1: pattern cards, then the hourly map with its **Edit** panel docked directly under it (scope, values, preview, Apply, Undo, Reset), then the selected day's hourly bars. Selecting on the map and editing happen in the same card.
- **Type straight into the table.** Select a cell (or drag across several hours), then type a number and press Enter, or double-click a cell (Enter or F2 on the keyboard). The cell turns into a small text box with a dark outline that mirrors the value box in the Edit panel, so the preview, the layer notes, the 0–100 check and the confirmation for replacing an exception all work exactly as before. Enter applies, Esc cancels, and what is applied follows the scope chosen in the panel (one cell becomes a single-slot exception, several hours one range edit, "every weekday" the pattern).
- **Clicking a pattern card** (Weekday, Weekend or Holiday) selects that pattern: the selected day moves to its first day and the edit scope becomes "every day of this pattern"; the card is highlighted and the day chart shows that day.
- Edit scope is explicit and visible. The Edit panel states it in one line ("Every weekday (9 days: 5, 6, 7, 8, 12, 13, 14, 15, 16 Apr), 09:00–15:00 · 63 slots" or "Tue 13 Apr, 09:00–15:00 · 7 slots"). Choosing "every day of this pattern" outlines the same hours on every affected day of the map with a dashed outline, and every day row says which pattern it follows ("Weekday pattern"). Clicking a day name selects all 24 hours of that day.
- Preview before applying. Existing exceptions are never replaced silently; replacing one needs an explicit checkbox.
- Values outside 0–100 are rejected and nothing changes. The message names the value ("Value 3 of 4: 120% is above 100%. Nothing was changed.") and offers a one-tap fix ("Use 100% instead" / "Cap to 0–100: 20, 30, 100, 50"); text that is not a number is named too (`src/parts/usageValues.ts`).
- Undo reverts only the last change, and the panel lists what it will revert and what stays ("Undo reverts only: single slot Mon 12 Apr, 12:00: 25% → 65%" / "Stays: range Tue 13 Apr 09:00–15:00"), so undoing the single-slot edit visibly keeps the rising segment. The history is not saved across reloads.
- Replacing an existing exception needs an explicit confirmation ("Replace the existing exception: 25% → 65%. Apply stays off until you confirm.") and the preview names the layer each current value comes from.
- **Paste / import…** opens a small box for values copied from a spreadsheet (commas, spaces, tabs or new lines, optional % signs). 24 values fill the whole day, fewer start at the first selected hour; invalid input (text, 120, too many values, passing midnight) is refused with a message and changes nothing. The pasted values land in the value field, so scope and preview still come before anything is applied. It is not an upload wizard or a column-mapping step (`src/parts/usagePaste.ts`).
- **Compact layout.** The pattern cards are one short row each (name, dates in ranges such as "5–8, 12–16 Apr", a mini chart, what sits on top); the map card header carries the colour legend and the Filters button; each day is one table row of about 32px; the Edit panel is one row (scope radios, one value box, and on the right Paste…, Undo, Reset profile and Apply) with a single line under it for the current state or the preview ("09:00 60→20 · 10:00 60→30 …"), errors and the undo line; the day chart is shorter with its legend in the card header. The page is about 1240px high instead of about 1980px.
- **Preview on the map.** When a change is ready to apply, the affected cells on the map show the new value (dashed outline, new shade), for one day or for every day of the pattern; cells that stay on top (exceptions and range edits under a pattern change, exceptions inside a range) keep their value. Hovering a cell reads "60% … → 30% (preview)".
- **Filters** behind a "Filters" button in the map card header (it shows how many are active; when any is, a line under it says what is shown and offers Clear filters): day type (All, Weekday, Weekend, Holiday), hour range (from and to) and usage level (Any, 0%, 1–29%, 30–59%, 60–100%). Day type and hour range hide rows and columns; the usage level dims cells that do not match, and a line says how many hours match. Filters change only the view, never the data or the selection; "Clear filters" resets them (`src/parts/usageFilter.ts`).
- **Layers are readable.** Hovering a cell, and the Edit panel for a single slot, say what holds the value and what is under it ("25% exception, over weekday pattern 40%"). For a range or a whole pattern the panel counts the layers in scope ("8 of 9 slots follow the pattern and will change; 1 stays on top (1 exception)"), and each pattern card says what sits on top of it ("On top: 1 exception"). A **Source** filter (All, Pattern, Range edits, Exceptions) dims everything else (`src/parts/usageLayers.ts`).
- The hourly heat map supports **drag across hours** of one day (plus click and Shift+click) and shows the **exact value, source and pattern of the cell under the pointer** in a line above the map.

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

**Export Excel** downloads `workspace-planning-data.xlsx` with the current state of both parts. **Import Excel** reads such a file and replaces the data. Code: `src/data/workbook.ts` (exceljs, loaded only when used), tests in `src/data/workbook.test.ts`.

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
| Type | Headings Inter 600 (line-height 1.2), body Lato 400. The app uses three sizes: **16px** for headings (page, card and service titles, pattern names), **14px** for everything you read or operate (labels, row names, panel field values, buttons, summaries, month names), **12px** also for the values inside the month grid's capacity and price boxes (less noise), **12px** for secondary text (hints, notes, badges, bar values, units). The larger site sizes (display 90, h1 52, h2 32, lead 24, body 18) stay in the token scale as reference only |
| Shape | Radius: small 8px, medium 12px, card 20px, pill 50px; `btn` 8px; `field` 10px (inputs and note bars). Shadow: card `0 4px 30px rgba(0,0,0,.1)` |
| Layout | Container 1170px (page) or 1280px (wide), page surface `gray-100`, white cards with 30px padding (20px on small screens), section spacing 20 / 40 / 60px |

**Colour roles in the two screens**
- Yellow tint with a dark border: a customised value or a selected hour. White: a default value. Grey: a pattern value. Dashed grey: a value kept while its month is off.
- Teal: a checked availability box, the price trend and usage bands, and a range edit in Part 2.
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
| `Card` | Panel with optional 16px title, action slot and soft shadow; 30px padding, or `dense` (20px sides, 16px top and bottom) for the service cards so they fit one screen |
| `Container`, `Section` | Page width and sections |
| `Tabs` | Accessible tablist with arrow-key navigation |
| `SiteHeader` | Sticky yellow bar: the page title (16px, black) on the left, a small centred `P1 | P2` toggle (the `Tabs` component in `compact` mode; its full names "Part 1 · Services" and "Part 2 · Usage profile" stay as tooltip and accessible name) and, on the right, "Signed in as Burak" with Sign out. On a phone the toggle and the user move under the title |

All variants are shown on one page: run `npm run dev` and open `/ui-preview.html`.

**Service card pattern** (`src/parts/ServiceCard.tsx`, used for Desk bookings and Event space)

One row per setting, one column per month, so every value sits at the intersection of "what" and "when".
- Header: title, status badge, subtitle on the left; "n of 12 months open" and a Turn all on/off button on the right.
- Grid: a 148px label column (bold title plus a grey hint such as "% of desks bookable") and twelve month columns at least 78px wide. Rows are separated by hairlines.
- Availability: a 20px checkbox with 6px rounded corners (2px grey border, teal fill and a white tick when checked; the `app-checkbox` class in `src/index.css`) beside the month name, in the same row. The Part 2 "replace exception" confirmation uses the same checkbox.
- Capacity and price: 70px-wide fields with 2px top and bottom padding (28px high), 10px radius, value right-aligned next to its unit ("100 %" or "£ 10"). Default is white, custom is yellow, "Not set" is dashed orange, and a field in an off month is dashed grey but keeps its value.
- Footer note bar: an info icon and one sentence explaining that turning a month off keeps its values, plus the "Kept while off" key.
- The grid has a minimum width of about 1090px and scrolls horizontally inside the card on narrow screens.

**Checked:** text and graphic colour pairs were measured against WCAG contrast thresholds, and both screens were checked at 1280, 900 and 390px with no horizontal page scroll. At 390px the month grid and the hourly views scroll inside their cards. Known gaps: the selected-tab underline, the light field borders (`gray-300`, 1.6:1) are low contrast on their own; availability is a native checkbox (checked state carried by the tick, the checkbox state and the month label colour). The exception bars rely on the printed value and `aria-label` as well as colour.

## Notes for the submission

Short annotations, as the brief asks. The **visually resolved view is Part 1** (Services, with the Task 1 setup configured and Desk bookings open). Part 2 is a working editor built on the same template (two-line row labels, a header row, hairline rows, rounded value boxes, in-card edit panel); its supporting states are described below.

### Decisions

**Part 1 · Services**
- *Complexity removed:* no rule hierarchy and no whole-service schedule. One grid, one row per setting and one column per month, so every value sits at the intersection of "what" and "when". Visitor access is a one-line unchanged row.
- *Control kept:* availability, capacity and price change independently, per month, one month or many (drag, row label, Shift/Ctrl, typing in a selected field). A value that is not changed keeps following its default.
- *Trade-off:* the grid needs about 1,090px and shows 36 values per service. It reads well for twelve months, but a longer horizon or sparse, repeating changes ("every summer") would be easier to express as rules.
- *Alternative model considered (rules view).* Instead of a grid, a list of rules such as "Capacity 60% · Jun–Aug", each with its own scope, applied in order. It makes Task 2 very direct (delete one rule) and scales to long periods. It makes the question the manager asks most, "what is August's capacity and why?", hard, because they must resolve overlapping rules in their head, and it invites precedence mistakes. I chose the grid because the horizon is twelve months and the answer should be visible, then kept the best part of the rules idea: the written **Check** under each card is a rules view derived from the grid (runs of months with their value and source), so the two stay consistent. *Borrowed:* spreadsheet cells (type to overwrite, drag across cells to select). *Where it stops:* no formulas, fill handles or free-form ranges; scope is always months, and it is always stated before applying.

**Part 2 · Usage profile**
- *Complexity removed:* 336 hourly rows become three daily patterns, a range and a single slot, edited in one editor. The map reads like Part 1's grid (a row per day, a column per hour, every cell a value you can read). The scope is chosen in words before applying ("Only Tue 13 Apr, 09:00–15:00" or "Every weekday … · 63 slots") and is drawn on the map (dashed outlines on every affected day), and the result is previewed on the map and on the day's bars before anything changes.
- *Control kept:* hourly precision, exceptions and precedence (holiday over weekday/weekend, then range edit, then single-slot exception). Every value says where it comes from ("25% exception, over weekday pattern 40%"); a change to a pattern says how many slots follow it and how many stay on top. An existing exception is never replaced without an explicit confirmation.
- *Trade-off:* values are typed (one value, a list, or pasted from a spreadsheet) rather than drawn on a curve. That keeps changes exact and checkable, but shape changes are slower and less direct than dragging bars, and the map shows 336 numbers, which is dense. Filters (day type, hour range, usage level, source) are the answer to the density; they dim or hide only in the view and never touch the data or the selection.
- *Worked example, checked in the running editor:* the rising segment on Tue 13 April (09:00–15:00 → 20, 30, 40, 50, 60, 70, 80) and then the single-slot edit on Mon 12 April 12:00 (25% → 65%) give exactly the brief's two result rows (13 April: 20–80; 12 April: 60, 60, 60, **65**, 40, 80, 80), and the first edit stays untouched by the second. `src/model/usage.test.ts` asserts the same values.
- *Single-slot undo:* each change is its own history entry and the panel says what Undo will revert and what stays ("Undo reverts only: single slot Mon 12 Apr, 12:00: 25% → 65%" / "Stays: range Tue 13 Apr 09:00–15:00"), so undoing the single-slot edit visibly leaves the rising segment. *Invalid value:* typing 120 shows "120% is above 100%. Nothing was changed.", offers "Use 100% instead" and keeps Apply disabled, so it cannot be applied; a list names which value is wrong ("Value 3 of 4: …"). *Bringing in a dataset:* "Paste / import…" takes values copied from a spreadsheet into the same value field, so scope and preview still apply; the Excel import is an extra, not an upload wizard.
- *Alternative considered (direct manipulation).* Editing by dragging bars of the day chart. It is quicker for shapes, but a dragged bar hides its scope (this day only, or every weekday?), makes exact values like 65 fiddly, and has no keyboard equivalent. I kept typing for precision and used the bars as the place to check the result.

### Reusable reasoning: default plus customisation, with a scoped reset
- *Use it when:* a setting has a supplied default that can be replaced for part of a range (months, days, groups), and people need to see both what applies and whether it is the default.
- *Do not use it when:* there is no meaningful default (Event space price is "not set", which must stay visibly different from a value), when every value has to be entered, or when values are calculated.
- *Must stay true:* a reset removes only the customisation of that one setting in the scope the person selected, returns it to the default, and touches nothing else (availability, other settings, other services). The control states what it will remove ("Reset to default (3 custom)"). *Why:* people only experiment if undoing is local and predictable. The card-level "Reset values" is the riskiest place to break this, so it is labelled with the count and followed by Undo.

### Customer value and validation (Part 1)
- *First successful use:* the manager sets Desk bookings to 60% in June–August and £12 in July–October without help, then reads the Check and confirms that only those months differ from the defaults.
- *Observable sign:* they finish without needing Reset or Undo to recover, and they can say what a desk costs in August and whether that is a default or a customisation.
- *Consequential assumption:* default/custom marking plus the written Check is enough to tell "what applies, when, and why" without opening every cell.
- *Task to test it (proposed, not run):* give a manager a configured year with three deliberate customisations and ask (1) "What will a desk cost in August, and why?" and (2) "Put summer capacity back to normal without changing prices."
- *Reconsider if:* people use the card-level "Reset values" when they meant one setting and lose custom prices, or believe turning a month off deletes its values. Either would mean removing the card-level reset or changing how "kept while off" is shown.

### Checks and tools
- *Checked:* the brief's rules, Task 1, Task 2 and the written Check against the model with automated tests (`src/parts/tasks.test.ts`); that the two CSV files are not applied additively (the start profile already contains the 12 April exception, so it is derived, not added: `src/model/usageDb.test.ts`); colour contrast by calculation; no horizontal overflow at 1400px and 390px.
- *Checked (Part 2):* both worked-example edits and the 120% rejection in a real browser session; the layer, filter, paste and value-check helpers with unit tests; no horizontal overflow at 1400px and 390px (the map scrolls inside its card).
- *Corrected:* low-contrast dimmed cells and bars (about 2.0–2.8:1) were replaced with solid greys and a stronger orange; the page first opened with Task 1 already solved and now opens on the brief's starting configuration; "Not set" is never shown or counted as £0.
- *Beyond the brief:* the Excel import/export, price summary and trend, and percentage price increase were not requested ("file-import flow" and "financial calculation" are out of scope). They are extras and can be ignored.
- *AI:* Claude Code built and iterated the prototype and drafted these notes; it helped most with fast iteration on layout and with writing tests from the brief's rules. I verified results by running the tests and reading them against the brief, comparing screenshots with the intended design, and measuring contrast, not by trusting generated code.

## Status

The prototype and the written notes are complete against the brief. Open points: Part 2's day chart is a read-only check (values are typed, not dragged); the usage-level filter dims instead of hiding, so a day with no match stays visible; known accessibility gaps are listed in "Checked" under the design system.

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
