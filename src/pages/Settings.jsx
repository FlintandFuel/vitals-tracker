import { useAuth } from '../contexts/AuthContext'
import { useTextSize, TEXT_SIZES } from '../contexts/TextSizeContext'

export default function Settings() {
  const { authUser, orgUser, signOut } = useAuth()
  const { size, setSize, labels } = useTextSize()

  return (
    <div className="space-y-8 p-4">
      <h1 className="text-[1.15rem] font-semibold text-ink">Settings</h1>

      <section className="space-y-3">
        <p className="font-semibold text-ink">Text size</p>
        <div className="flex gap-3">
          {TEXT_SIZES.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setSize(option)}
              className={`min-h-[60px] flex-1 rounded-xl border-2 font-semibold ${
                size === option ? 'border-accent text-accent' : 'border-border text-ink-muted'
              }`}
            >
              {labels[option]}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-2 rounded-xl border border-border p-4">
        <p className="text-ink-muted">
          Signed in as <span className="font-semibold text-ink">{orgUser?.displayName || authUser?.email}</span>
        </p>
        <p className="text-ink-muted">Role: {orgUser?.role === 'manager' ? 'Manager' : 'Staff'}</p>
      </section>

      <section className="rounded-xl border border-border p-4">
        <p className="text-ink-muted">
          Your residents' information is stored in Johannesburg, South Africa.
        </p>
      </section>

      <button
        type="button"
        onClick={signOut}
        className="min-h-[60px] w-full rounded-xl border border-border font-semibold text-ink-muted"
      >
        Sign out
      </button>
    </div>
  )
}
