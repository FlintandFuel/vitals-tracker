// Simple stroke icons, no fills, so they read clearly at small sizes on
// cheap screens. Every icon is always paired with a text label
// (PART 1, rule 2) — never used alone anywhere in the app.
export function ResidentsIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M17 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1" />
      <circle cx="9" cy="7" r="3.25" />
      <path d="M19.5 20v-1a3.5 3.5 0 0 0-2.5-3.35" />
      <path d="M14.75 3.6a3.25 3.25 0 0 1 0 6.3" />
    </svg>
  )
}

export function FilesIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h3.6a1.5 1.5 0 0 1 1.2.6l1.4 1.9h8.3A1.5 1.5 0 0 1 21.5 8v10a1.5 1.5 0 0 1-1.5 1.5H4.5A1.5 1.5 0 0 1 3 18V5.5" />
    </svg>
  )
}

export function SettingsIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="3.25" />
      <path d="M12 3.5v2.2M12 18.3v2.2M4.6 6.6l1.55 1.55M17.85 15.85l1.55 1.55M3.5 12h2.2M18.3 12h2.2M4.6 17.4l1.55-1.55M17.85 8.15l1.55-1.55" />
    </svg>
  )
}

export function BackArrowIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  )
}
