# Claude Code Build Prompt — Resident Vitals Tracker

> Paste everything below the line into Claude Code in VS Code as the initial build instruction.

---

## Project

Build a mobile-first web app (PWA) that lets nursing staff in a South African old age home record and track residents' vital signs. It replaces a paper book they currently write measurements into by hand.

**Stack:** React + Vite, Tailwind CSS, Firebase (Hosting, Firestore, Authentication). Charts via Recharts. Excel handling via SheetJS (`xlsx`). No backend server — Firestore direct from the client, secured with Firestore Security Rules.

**Users:** several nursing staff of varying ages and comfort with technology, working from phones and a shared ward tablet, standing next to a resident, often with poor wifi.

**Non-goal:** this is a *record-keeping* tool, not a clinical decision tool. It must never give medical advice, diagnoses, or treatment suggestions. Flags are visual prompts for staff to review, nothing more.

---

# PART 1 — THE DESIGN CONSTRAINT (read this before writing any UI)

This app will be used by people who are not comfortable with technology and may have reduced eyesight and dexterity. Simplicity is the primary product requirement, not a nice-to-have. If a feature cannot be made simple, leave it out.

**Hard rules — do not violate these anywhere in the app:**

1. **Every core task is two or three taps.** Save a reading, view a graph, export, import. Count the taps on every screen you build; if a core task exceeds three, redesign it.
2. **No icon without a text label underneath or beside it.** Ever. A magnifying glass, a hamburger, three dots, a floating pencil — none of these are understood reliably by this audience.
3. **No hidden navigation.** No hamburger menu, no drawer, no swipe-only actions, no long-press-only actions. Everything reachable is visible on screen.
4. **Maximum three destinations in the whole app**, as a fixed bottom bar with large icons *and* labels: **Residents**, **Files**, **Settings**. Nothing nested more than one level deep below those.
5. **One primary button per screen**, full width, at the bottom, in the accent colour, with a plain-language verb: "Save", "Export to Excel", "Import from Excel". Secondary actions are visibly smaller and greyer.
6. **Plain language throughout.** "Blood pressure", not "BP". "Save", not "Submit". "Blood pressure over time", not "Trend analysis". "Add a person", not "Create resident record". No abbreviations, no jargon, no technical error messages.
7. **Nothing is ever ambiguous about whether it saved.** After saving, show a full-width green confirmation panel with a large tick, the resident's name, and the values just recorded. It stays for three seconds and can be dismissed by tapping. Never a small toast in a corner.
8. **No blank or loading-only screens.** Always show something, with plain text like "Loading your residents…".

**Sizing and legibility:**

- Base font size 18px minimum for body text. Use `rem` units throughout and do not set `user-scalable=no` — system font scaling must work.
- Resident names in lists: 22px, semi-bold. Recorded numbers: 24px+. The numbers being typed on the entry screen: 44px+.
- Minimum touch target 60×60px. Minimum 16px of space between any two tappable things.
- Contrast ratio of at least 7:1 for all text (WCAG AAA). No grey-on-grey, no thin light-weight fonts, no placeholder text carrying meaning.
- Never use colour as the only signal. Every colour-coded status also has a word or a shape.
- Include a text size setting: three big buttons, **Normal / Large / Extra large**, which scale the root font size. Some users will not know how to change it in their phone settings.

---

# PART 1B — MOBILE STABILITY AND LEGIBILITY (treat as a core feature, not polish)

This app is used almost entirely on phones, held one-handed, in variable light, often on cheap Android devices on a slow connection. If it jumps, reflows, zooms unexpectedly, or loses the user's place, it will be abandoned for the paper book. Treat the following as functional requirements with the same weight as saving a measurement.

**Layout that never moves**

- Use `100dvh`, never `100vh`. On iOS Safari the address bar collapses on scroll and `100vh` causes the entire layout to jump — this is the single most common mobile bug in this kind of app.
- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`. Never `user-scalable=no` and never `maximum-scale=1` — pinch zoom must work for anyone who needs it.
- Respect safe-area insets (`env(safe-area-inset-bottom)` and `-top`) so the fixed bottom bar clears the home indicator and nothing hides behind a notch.
- The scrollable content area must have bottom padding equal to the bottom bar height plus the safe-area inset. Content must never sit underneath the bar.
- **Zero cumulative layout shift.** Reserve fixed height for the charts, the list rows and any loading area before data arrives. Skeleton placeholders must occupy exactly the same space as the content that replaces them. Nothing may push down or reflow once loaded.
- `overscroll-behavior: none` on the body so a stray downward swipe cannot pull-to-refresh and discard a half-entered measurement.
- No horizontal scrolling anywhere in the app. Long resident names wrap or truncate with an ellipsis; the readings table scrolls inside its own container, never the page.

**Text and input**

- All input elements at 16px minimum computed font size. Below that, iOS Safari auto-zooms on focus and the layout visibly lurches.
- The in-app number keypad exists partly for this reason: it removes the OS keyboard entirely from the main workflow, and with it the resize, zoom and scroll-jump problems that come with it. Where a device keyboard is unavoidable (name, note), keep the field visible above it and do not let the layout collapse.
- System font stack (`-apple-system, "Segoe UI", Roboto, sans-serif`) — fast, familiar, and rendered at a size the OS user has already chosen.
- Set `color-scheme: only light` and build a single light theme. A half-supported dark mode on a clinical app is a legibility failure; forcing one theme is the safer choice.

**Navigation and state**

- In installed PWA / standalone mode there is **no browser back button**. Every screen below the top level must have a visible, labelled "Back" button in the top left. Test this specifically in standalone mode, not just in a browser tab.
- Preserve scroll position when returning from a resident's page to the list. The nurse working down a list of forty residents must not be sent back to the top each time.
- Never sign the user out on app resume. Firebase auth persistence set to `browserLocalPersistence`.
- Disable the save button while a save is in flight and guard against double-taps. A duplicated reading is worse than a slow one.
- Handle orientation change without breaking. Portrait is the design target; landscape must remain usable, not pretty.

**Performance on cheap hardware and bad connections**

- Code-split the Excel library (SheetJS) and the charting library (Recharts) so they load only on the screens that use them. The resident list and entry screen must be usable on a slow connection before those bundles arrive.
- Recharts `ResponsiveContainer` collapses to zero height unless its parent has an explicit height — set one. Verify the charts actually render at 360px wide.
- Cap the initial reading history query (most recent 100, with a "Show more" button) rather than loading a resident's entire history. Downsample chart data above roughly 200 points.
- Limit active Firestore listeners to the screen in view; detach on unmount.

**Verification — do this before telling me a phase is done**

Test at 360×640 (common low-cost Android in South Africa), 375×667, 390×844, and 768×1024. On each, confirm:

1. No horizontal scroll on any screen.
2. No layout shift when data loads.
3. The bottom bar is fully visible and tappable, clear of the home indicator.
4. Both charts render and their tooltips respond to a tap, not a hover.
5. A measurement can be recorded start to finish without the layout moving.
6. Every screen has a visible way back.
7. The app still works with the network throttled off, and says so plainly.

---

# PART 2 — CORE FEATURES

> Every screen built below must satisfy Part 1B. Run the seven verification checks at the end of each phase before reporting it complete.

### 1. Residents

The **Residents** tab is the home screen and the app opens straight to it — no dashboard, no landing page.

- A simple vertical list. Each row is large (minimum 88px tall) and shows: resident name (large), room number, last measurement date in plain words ("Measured 3 days ago" / "Not measured for 16 days"), and a status pill with **both** a colour and a word: green "Up to date", amber "Due now", red "Overdue".
- Sorted so overdue people are at the top, then due, then everyone else alphabetically.
- One search box pinned at the top, labelled "Search by name or room", always visible, never hidden behind an icon.
- Tapping a row opens that person's page. Tapping the big "Record measurement" button on that page opens entry.
- One full-width button at the bottom of the list: "Add a person".
- Adding a person asks only for **name and room number**. Everything else (date of birth, admission date, notes, how often to measure) is optional and sits below a clearly labelled "More details (optional)" section that starts collapsed.
- Residents are archived, never deleted. Archived people are hidden from the main list and reachable from Settings.

### 2. Recording a measurement — the two-tap path

Tap a resident → tap "Record measurement" → type three numbers → tap "Save". This flow must be fast enough to do standing at a bedside.

- One screen, three large fields stacked vertically with big plain labels: **"Top number (systolic)"**, **"Bottom number (diastolic)"**, **"Heart rate (pulse)"**. Include the everyday phrasing alongside the clinical term — different staff will think in different terms.
- Build a **large in-app number keypad** (0–9, delete, and a "Next" key) rather than relying on the device keyboard. Keys at least 72px tall. The device keyboard on a tablet is small, inconsistent, and often shows letters. The keypad is fixed to the bottom half of the screen and the fields are above it.
- Focus advances automatically to the next field when a plausible number is complete, and "Next" moves it manually. After the third field, the "Next" key becomes a big green "Save".
- The resident's name and room number are shown large at the top of this screen the entire time, so there is never doubt about who is being recorded.
- Date and time default to now. Changing it is one tap on the date line, which offers three big buttons: **Today / Yesterday / Choose a date**. Do not use a native date picker as the first option.
- Optional extras (position — sitting/standing/lying, arm — left/right, a short note) live under a collapsed "Add a note (optional)" section. Never shown by default.
- **Typo protection:** on save, check systolic 60–260, diastolic 30–160, pulse 30–200, and systolic greater than diastolic. If a value falls outside, show a large friendly confirmation — "You entered 120 over 800. Is that correct?" — with "Yes, that's correct" and "Let me fix it". Never block the save outright; staff may have a genuine reason.
- After saving, return to the resident's page with the green confirmation panel showing.

### 3. Viewing trends — zero extra taps

The graphs are already on the resident's page, below the "Record measurement" button. No separate "view charts" step.

- **Graph 1 — "Blood pressure over time":** systolic and diastolic as two lines on one chart. They share the same unit and scale, and the gap between them is meaningful, so they belong together.
- **Graph 2 — "Heart rate over time":** its own chart. Different unit and range; combining it would flatten both.
- Do **not** put all three lines on one axis.
- Thick lines (3px), large visible dots on each data point, large axis labels, a plain-language legend below the chart with text labels, not just colour swatches.
- Date range as three big buttons above the charts: **3 months / 1 year / All**. Not a dropdown.
- Optional light reference bands on the blood pressure chart, defined in one config file so the thresholds can be adjusted. Off by default, toggled in Settings. Label them as reference ranges for staff review, with no interpretive or advisory text anywhere. The config file must state **which published guideline the thresholds follow** (default to the South African Hypertension Society / ESC categories) and display that name in small text under the chart when bands are switched on. Staff and visiting doctors will ask, and an unattributed coloured band is worthless to a clinician.
- Below the graphs, a plain reverse-chronological table of readings, showing date, the three numbers, and who recorded it. An obvious "Edit" button on each row — not a swipe, not an icon.

### 4. One-page report for the visiting doctor — two taps

Old age homes have a visiting GP. Today the nurse hands over the paper book. The app must replace that moment, or the book stays on the desk.

- A second button on the resident's page: **"Print report for doctor"**.
- It opens a clean single-page A4 layout: resident name, room, age, the date range, both graphs, and a table of every reading in that range with who recorded it. Facility name at the top, printed date at the bottom.
- Implement this as a **dedicated print stylesheet plus `window.print()`** — no PDF library. The browser's own print dialog lets the user print directly or save as PDF on every platform, and it is one fewer dependency. Hide all app chrome (bottom bar, buttons, connection status) in the print view.
- Default range is the last 3 months. A small "Choose dates" option sits below the button for anything else.
- The layout must be readable when printed in black and white — differentiate the systolic and diastolic lines by dash pattern and marker shape, not colour alone.
- A second option on the same screen: **"Print report for everyone"**, producing one page per resident in a single print job. This is what gets handed over before a doctor's round.

### 5. Rounds — for multiple staff working at once

A "Start round" button at the top of the Residents list. It walks through everyone due or overdue, one person per screen, with the entry keypad ready and a plain progress line: "Person 4 of 23". Buttons: "Save and next" and "Skip this person".

Because several staff may be doing rounds at the same time:
- The round list updates live (Firestore listener). If someone else records a resident while a round is in progress, that person is removed from the remaining queue and a quiet line appears: "Sarah recorded Mr Nkosi a moment ago."
- If two people open the same resident's entry screen, both can save — do not lock records. Instead, if a reading already exists for that resident within the last 2 hours, show it clearly at the top of the entry screen before saving: "Already measured today at 09:15 by Sarah — 128/82, pulse 74." Let the user decide whether to continue.

### 6. Import from Excel — three taps

Under the **Files** tab. Tap "Import from Excel" → choose the file → check the preview → tap "Import".

- Parse client-side with SheetJS. Accepts `.xlsx` and `.csv`.
- **Auto-detect the columns.** Match header names against a list of common variants (name, resident, patient / date, date taken / systolic, sys, top / diastolic, dia, bottom / pulse, heart rate, hr). Also detect blood pressure supplied as a single combined column like `120/80` and split it automatically.
- **Only show the column-mapping screen if auto-detection fails**, and when it does, show it as a simple list of plain questions: "Which column has the person's name?" with a dropdown of the spreadsheet's headers. Remember the mapping in localStorage so a repeat import from the same source skips the screen entirely.
- Handle dates as `YYYY-MM-DD`, `DD/MM/YYYY` (South African convention — assume day first) and Excel serial numbers.
- **Preview before anything is written.** A plain summary in words at the top — "142 measurements will be added. 3 new people will be created. 8 rows are already in the app and will be skipped. 2 rows have a problem." — followed by the detail table. Nothing is saved until "Import" is tapped.
- Fuzzy-match names against existing residents (case and whitespace insensitive plus a similarity check) and show any uncertain matches as a short confirm list: "Is 'M. Nkosi' the same person as 'Michael Nkosi'?" Yes / No, per row.
- Skip duplicates by matching resident plus date and time.
- Mark imported readings with `source: 'import'`.
- Write in batches of 500 (the Firestore batch limit) with a plain progress bar and a word count, not a spinner.

### 7. Export to Excel — two taps

Under the **Files** tab. Tap "Export to Excel" → tap "Download everything" → the file downloads.

- The default button exports every resident and every reading. That is what will be wanted 90% of the time, so it must not require any decisions.
- A visibly smaller secondary button below it, "Choose what to export", opens a simple screen for one resident and/or a date range.
- Output an `.xlsx` with a sheet called "All measurements" (resident name, room, date, time, systolic, diastolic, pulse, position, arm, note, recorded by), plus one sheet per resident. Sanitise sheet names — 31 characters maximum, no `[]:*?/\`.
- Frozen header row, sensible column widths, bold headers.
- Filename `measurements-YYYY-MM-DD.xlsx`.
- **The export must be re-importable by the import function without editing.** Round-trip test it.

---

# PART 3 — MULTIPLE USERS

Build for a team from the start. Two roles only — more roles means more complexity for no benefit at this size.

- **Staff** — record measurements, view everything, add residents, import and export.
- **Manager** — everything above, plus adding and removing staff accounts and archiving residents.

### Two sign-in modes, chosen by a setting

Support both from the start; they cover different realities in the same building.

**Mode A — personal device (default).** Each staff member signs in once with email and password on their own phone and stays signed in indefinitely. Their name is attached to everything they record.

**Mode B — shared ward tablet.** The device signs in once to the facility. On opening, the app shows a "Who is working?" screen: a grid of large tiles with each staff member's name, tapped to select, then a 4-digit PIN. Two taps plus a PIN. The selected person stays active until the app is idle for 10 minutes or "Finish shift" is tapped, then it returns to the tile screen. The active person's name is always visible in the top bar.

> **Note the tradeoff and record it in the README:** in shared mode, attribution is trusted rather than cryptographically enforced, since Firestore rules can only verify the device account. For a facility with a handful of staff who know each other this is proportionate, but it is a real difference from Mode A and the facility should know which one they are running.

### Auth implementation

- Firebase Authentication. Put **all** auth logic behind a single `useAuth` hook and an `AuthProvider`, with the enabled providers listed in one config array, so adding `GoogleAuthProvider` later is a one-line change with no UI rework.
- Ship v1 with email and password. Google sign-in comes later.
- No open sign-up. A manager adds staff from Settings, which creates the user document; a signed-in account with no user document sees a plain "You don't have access to this app yet — ask your manager to add you" screen.
- Adding a staff member asks for name, email and role, and nothing else.
- Removing a staff member sets `active: false`. Never delete the account — their name must remain attached to their historical readings.

---

# PART 4 — BACKEND AND INFRASTRUCTURE

### Firestore data model

Namespace everything under an organisation from day one, even with one customer. It costs nothing now and makes a second facility or a reskin trivial later.

```
/organisations/{orgId}
    name, timezone: 'Africa/Johannesburg',
    signInMode: 'personal' | 'shared',
    createdAt

/organisations/{orgId}/users/{uid}
    displayName, email, role: 'staff' | 'manager',
    pinHash (shared mode only), active: bool, createdAt

/organisations/{orgId}/residents/{residentId}
    fullName, fullNameLower, roomNumber, dateOfBirth, admissionDate,
    notes, measurementIntervalDays: 7 | 14,
    status: 'active' | 'archived',
    lastReadingAt, createdAt, createdBy, updatedAt

/organisations/{orgId}/residents/{residentId}/readings/{readingId}
    takenAt (Timestamp), systolic, diastolic, pulse,
    position, arm, note,
    recordedBy (uid), recordedByName,
    source: 'manual' | 'import',
    amended: bool, amendments: [{ changedAt, changedBy, changedByName, previous: {...} }],
    status: 'active' | 'voided', voidReason,
    createdAt

/organisations/{orgId}/auditLog/{entryId}
    at, uid, userName, action, targetType, targetId, detail
```

- `takenAt` as a Firestore Timestamp; render everything in `Africa/Johannesburg`.
- Denormalise `lastReadingAt` and `recordedByName` so the list and history screens never need extra queries.
- Store `fullNameLower` for case-insensitive search and import matching.
- Composite index on readings ordered by `takenAt`.
- In shared mode, store only a salted hash of the PIN, never the PIN itself.

### Edits keep history, never overwrite

When a reading is edited, push the previous values into the `amendments` array with a timestamp and who changed it, and set `amended: true`. Show a small plain "Edited" word in the history table. For health records the audit trail is the point.

### Firestore Security Rules — write these properly, never test mode

- Deny all by default.
- Read and write only for an authenticated user with an `active: true` user document in that organisation.
- Residents and readings: **no `delete` permitted from the client for any role.** Voiding is an update to `status`.
- Validate on write: required fields present, the same numeric bounds enforced server-side as on the client, and `recordedBy` must equal `request.auth.uid` in personal mode.
- Only `manager` may write to `/users` or archive residents.
- Include a `firestore.rules` file and rules unit tests using `@firebase/rules-unit-testing`.

### Offline support — required

- Firestore offline persistence via `persistentLocalCache` with multi-tab support.
- Full PWA: manifest, service worker (`vite-plugin-pwa`), installable to the home screen, proper icons.
- The app must be completely usable with no connection — resident list, recording, recent history — and sync when the connection returns.
- A permanent, plainly worded connection line at the top: "Saved and up to date" or "No internet — 4 measurements will be sent when you're back online." Never a bare icon. Staff must never be uncertain whether their work was saved.
- With several staff on the same data, use real-time listeners rather than one-off fetches so lists stay current.

### Data protection (POPIA)

Health data is *special personal information* under South Africa's POPIA and carries stricter obligations than ordinary personal data.

- Set the Firestore location to `africa-south1` (Johannesburg) if available in the project, otherwise the nearest region — and record the choice in the README. **Location is fixed at project creation and cannot be changed afterwards, so decide before the first deploy.**
- No resident personal data in analytics, logs, error reports or URLs. Use document IDs in routes, never names.
- Scheduled Firestore exports to a Cloud Storage bucket for backups, with the restore procedure documented in the README.
- Log sign-ins, exports, imports, voided readings and staff changes to `auditLog`.
- Show the facility where their data lives. A plain line in Settings: **"Your residents' information is stored in Johannesburg, South Africa."** The buyer's information officer will ask this, and most competing products host offshore.
- A **"Download all our data"** button in Settings that exports everything — residents, all readings, staff list — as a single Excel file, with no date range and no options. The facility must be able to leave with their records at any time, in one tap. Say so plainly under the button: "This file contains everything in the app. It's yours to keep."
- A README section listing what a POPIA-compliant deployment still needs from the *facility*: resident or next-of-kin consent for processing, a named information officer, and a defined retention period. Flag it clearly as the operator's responsibility, not something the app handles.

---

# PART 4B — SCOPE BOUNDARY

**Version one records exactly three things: systolic, diastolic, pulse.** Do not add weight, temperature, blood sugar, oxygen saturation, medication records, care plans, incident reports, staff rostering or family access. Every one of those has been considered and deliberately excluded. If a feature is not described in this brief, ask me before building it.

However, **do not hard-code the assumption that there are only three measurements.** Specifically:

- Define the three measurements once in `src/config/measurements.js` — key, display label, everyday label, unit, valid range, which graph it belongs to.
- The entry screen, the validation, the history table, the export column generation and the chart series must all be derived from that config, not written out three times by hand.
- The readings document stores each measurement as a named field (`systolic`, `diastolic`, `pulse`), not a fixed array or a generic blob — so adding a fourth later is additive and requires no data migration.

The goal is that adding weight or temperature in version two is a config entry plus a chart definition, not a rewrite. Build the seam, not the feature.

---

# PART 5 — BUILD SEQUENCE

Build and let me verify each phase before moving to the next.

1. **Phase 1** — Vite + React + Tailwind + Firebase, the design system (type scale, colours, button and list components, the text size setting), **the mobile layout shell from Part 1B — safe areas, `100dvh`, fixed bottom bar, back buttons, no layout shift** — auth shell in personal mode, security rules, resident add/edit/archive, resident list with search and status sorting.
2. **Phase 2** — Measurement entry with the in-app keypad, validation and typo confirmation, history table, edit with amendment history.
3. **Phase 3** — Both graphs, date range buttons, reference bands, and the printable doctor report.
4. **Phase 4** — Multiple users: staff management screen, roles in the rules, shared-tablet mode with the tile and PIN screen, live rounds.
5. **Phase 5** — Import from Excel with auto-detection and preview.
6. **Phase 6** — Export to Excel, round-trip tested against the importer.
7. **Phase 7** — PWA, offline persistence, sync status, audit log, deploy to Firebase Hosting.

---

# PART 6 — CONVENTIONS

- Mobile-first. Design for a phone in one hand; tablet and desktop are progressive enhancements of the same layout, not different layouts.
- Calm, clinical, high-contrast visual language. Generous whitespace, no decoration, no gradients, no animation beyond simple fades. One accent colour for actions, a separate reserved set for status.
- Functional components with hooks. No class components.
- All Firestore access through `src/services/` — no direct Firestore calls inside components.
- Config-driven constants (validation bounds, reference ranges, measurement intervals, header-name variants for import detection) in `src/config/` with comments explaining each value.
- Error messages in plain language with a next action: "That file couldn't be read. Make sure it's an Excel or CSV file and try again." Never a stack trace, never a Firebase error code.
- `.env` for Firebase config, `.env.example` committed, `.env` gitignored.
- README covering setup, Firebase configuration, deploy commands, the two sign-in modes and their tradeoff, and the POPIA notes above.

Start with Phase 1. Ask me about anything ambiguous before building rather than assuming.
