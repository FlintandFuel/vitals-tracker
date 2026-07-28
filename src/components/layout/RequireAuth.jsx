import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import PlainMessage from '../ui/PlainMessage'
import NoAccess from '../../pages/NoAccess'

export default function RequireAuth() {
  const { loading, authUser, hasAccess } = useAuth()

  if (loading) {
    return <PlainMessage>Loading your account…</PlainMessage>
  }
  if (!authUser) {
    return <Navigate to="/sign-in" replace />
  }
  if (!hasAccess) {
    return <NoAccess />
  }
  return <Outlet />
}
