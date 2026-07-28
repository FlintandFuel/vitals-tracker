# Vitals Tracker

A mobile-first web app (PWA) for nursing staff at a South African old age
home to record and track residents' blood pressure and pulse — replacing
the paper book they currently write measurements into by hand.

This is a **record-keeping tool, not a clinical decision tool.** It never
gives medical advice, diagnoses, or treatment suggestions. Status pills
and reference bands are visual prompts for staff to review, nothing more.

**Stack:** React + Vite, Tailwind CSS v4, Firebase (Hosting, Firestore,
Authentication). Charts via Recharts. Excel handling via SheetJS (`xlsx`).
No backend server — Firestore is called directly from the client,
secured with Firestore Security Rules.

## Status

Phase 1 of 7 (see the build brief, `vitals-tracker-build-prompt.md`, PART 5):
design system, mobile layout shell, personal-mode auth, security rules,
and resident add / edit / archive with search and status sorting.
Measurement entry, graphs, the doctor's report, multi-user rounds,
Excel import/export, and PWA/offline support land in later phases.

A **"View a demo"** link on the sign-in screen runs the app against
sample, in-memory data — no Firebase project or account required. Useful
for showing the facility what it looks like before committing to real
accounts.

## Setup

```bash
npm install
cp .env.example .env   # then fill in your Firebase project's config
npm run dev
```

### Firebase config

Create a Firebase project with **Authentication** (Email/Password
provider) and **Firestore** enabled, then fill in `.env` from your
project's web app config (Project settings → General → Your apps).

**Firestore location is fixed at project creation and cannot be changed
afterwards.** For this project, set it to `africa-south1` (Johannesburg)
if available, otherwise the nearest available region — South Africa's
POPIA treats health data as *special personal information*, so where it
lives matters. Record whichever region you actually chose:

> **Firestore region for this deployment:** `africa-south1` (Johannesburg).

### Bootstrapping the first organisation and manager account

The app has no open sign-up by design (see PART 3 of the build brief) —
a manager adds every other staff member from Settings. But that first
manager account has to come from somewhere, so there's a one-time seed
script:

```bash
# 1. Firebase console → Project settings → Service accounts →
#    Generate new private key → save as serviceAccountKey.json in the
#    project root (already gitignored).
# 2. Run:
npm run seed -- --facility "Facility Name" \
  --managerEmail you@example.com \
  --managerName "Your Name" \
  --managerPassword "temporary-password" \
  --orgId main
```

`--orgId` defaults to `main` and must match `VITE_ORG_ID` in `.env`. Sign
in at the app afterwards with the email/password you provided, and change
that password if it was shared over an insecure channel.

### Testing the security rules

Rules unit tests use `@firebase/rules-unit-testing` against the Firestore
emulator, which requires a local JRE (the emulator runs on the JVM):

```bash
npm run test:rules
```

### Running the app's own tests

```bash
npm test
```

## Deploying

```bash
npm run build
firebase deploy --only hosting,firestore:rules,firestore:indexes
```

`firebase.json` and `firestore.indexes.json` are already set up; run
`firebase use --add` once to point the Firebase CLI at your project.

## The two sign-in modes

Set per-organisation via `signInMode` on the `/organisations/{orgId}`
document (`personal` or `shared`):

- **Mode A — personal device (default).** Each staff member signs in
  once with email and password on their own phone and stays signed in
  indefinitely. Their name is attached to everything they record.
- **Mode B — shared ward tablet.** The device signs in once to the
  facility; staff pick themselves from a tile grid and enter a 4-digit
  PIN. Lands in phase 4.

**Tradeoff to know before choosing Mode B:** in shared mode, attribution
to a specific staff member is *trusted*, not cryptographically enforced —
Firestore Security Rules can only verify the one device account that's
actually signed in, not which staff member is currently selected on it.
For a facility with a handful of staff who know each other, this is
proportionate. It is a real difference from Mode A, and whoever runs the
facility should know which mode they're running.

## POPIA notes (South Africa's data protection law)

Resident vital signs are *special personal information* under POPIA and
carry stricter obligations than ordinary personal data. This app helps
with some of that (see below) but **a compliant deployment also needs the
following from the facility operating it — this app does not and cannot
provide these on its own:**

- Consent from residents (or next of kin) for processing their health
  data.
- A named information officer for the facility.
- A defined retention period for readings and audit logs.

What the app itself does:

- Firestore region is chosen at setup for exactly this reason (see
  above).
- No resident names or personal data appear in analytics, logs, error
  reports, or URLs — routes use document IDs, never names.
- Every reading, resident, and staff change is logged to `auditLog`, and
  edits keep full history (`amendments`) rather than overwriting.
- Settings will show a plain "Your residents' information is stored in
  Johannesburg, South Africa" line, and (in a later phase) a
  one-tap "Download all our data" export so the facility can leave with
  its full records at any time.
- Scheduled Firestore exports to Cloud Storage for backups — set this up
  in the Firebase console once the project is live; document the restore
  procedure here once it's configured.

## Project structure

```
src/
  config/       Constants: measurements, validation bounds, reference
                ranges, schedule, auth providers — see PART 4B of the
                build brief for why these live in config, not scattered
                through the code.
  contexts/     AuthProvider/useAuth, TextSizeProvider, the resident
                data-source indirection that lets /demo run without
                Firebase.
  components/   Shared UI (Button, StatusPill, ConfirmationPanel, …) and
                the mobile layout shell (AppShell, BottomBar, PageHeader).
  services/     All Firestore access. No component calls Firestore
                directly.
  demo/         The in-memory "View a demo" experience — sample data,
                nothing touches the network.
  pages/        One file per screen.
  utils/        Dates (Africa/Johannesburg formatting), resident status
                calculation, scroll-position memory.
tests/
  firestore.rules.test.js   Security rules unit tests.
firestore.rules             Security rules (deny-by-default).
firestore.indexes.json      Composite indexes.
scripts/seed-org.mjs        One-time bootstrap script (see above).
```
