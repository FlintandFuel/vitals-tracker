import { Outlet, useNavigate } from 'react-router-dom'
import { AuthContext } from '../contexts/AuthContext'
import { ResidentsServiceProvider } from '../contexts/ResidentsServiceContext'
import { ReadingsServiceProvider } from '../contexts/ReadingsServiceContext'
import * as demoResidentsService from '../services/demo/demoResidentsService'
import * as demoReadingsService from '../services/demo/demoReadingsService'

/**
 * "View a demo" on the sign-in screen renders the real app screens against
 * sample, in-memory data instead of Firestore — nothing here reaches the
 * network, so a facility can see how it works before any real account or
 * organisation exists. Supplies the same AuthContext/ResidentsService/
 * ReadingsService shapes the real providers do, so every page underneath
 * is unaware it's in a demo. Used directly as a layout route's `element`
 * (renders an `<Outlet/>`), so it composes with nested routes exactly
 * like the real tree does — no separate demo-specific route shape needed.
 */
export default function DemoProviders() {
  const navigate = useNavigate()

  const authValue = {
    loading: false,
    authUser: { uid: 'demo-user' },
    orgUser: { displayName: 'Demo viewer', role: 'manager', active: true },
    hasAccess: true,
    isManager: true,
    signInWithGoogle: async () => {},
    signOut: async () => navigate('/sign-in'),
  }

  return (
    <AuthContext.Provider value={authValue}>
      <ResidentsServiceProvider service={demoResidentsService}>
        <ReadingsServiceProvider service={demoReadingsService}>
          <Outlet />
        </ReadingsServiceProvider>
      </ResidentsServiceProvider>
    </AuthContext.Provider>
  )
}
