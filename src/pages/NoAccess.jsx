import { useAuth } from '../contexts/AuthContext'

export default function NoAccess() {
  const { signOut } = useAuth()

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-surface-muted px-6 text-center">
      <p className="text-[1.15rem] font-semibold text-ink">
        You don't have access to this app yet — ask your manager to add you.
      </p>
      <button
        type="button"
        onClick={signOut}
        className="min-h-[60px] rounded-xl border border-border px-6 font-semibold text-ink-muted"
      >
        Sign out
      </button>
    </div>
  )
}
