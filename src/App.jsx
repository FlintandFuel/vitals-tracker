import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { TextSizeProvider } from './contexts/TextSizeContext'
import RequireAuth from './components/layout/RequireAuth'
import AppShell from './components/layout/AppShell'
import SignIn from './pages/SignIn'
import ResidentsList from './pages/ResidentsList'
import ResidentForm from './pages/ResidentForm'
import ResidentPage from './pages/ResidentPage'
import ResidentEditPage from './pages/ResidentEditPage'
import RecordMeasurement from './pages/RecordMeasurement'
import Files from './pages/Files'
import Settings from './pages/Settings'
import DemoProviders from './demo/DemoProviders'

/**
 * The three-destination tree shared by both the real app and the demo,
 * wrapped in AppShell (fixed bottom bar). Record measurement is a
 * sibling, not a child of this group — its keypad takes the bottom half
 * of the screen, which the tab bar would otherwise collide with
 * (PART 2, section 2).
 */
function AppShellRoutes() {
  return (
    <Route element={<AppShell />}>
      <Route path="residents">
        <Route index element={<ResidentsList />} />
        <Route path="add" element={<ResidentForm mode="add" />} />
        <Route path=":residentId" element={<ResidentPage />} />
        <Route path=":residentId/edit" element={<ResidentEditPage />} />
      </Route>
      <Route path="files" element={<Files />} />
      <Route path="settings" element={<Settings />} />
    </Route>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <TextSizeProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/residents" replace />} />
            <Route path="/sign-in" element={<SignIn />} />

            <Route element={<RequireAuth />}>
              {AppShellRoutes()}
              <Route path="residents/:residentId/record" element={<RecordMeasurement />} />
            </Route>

            <Route path="/demo" element={<DemoProviders />}>
              <Route index element={<Navigate to="residents" replace />} />
              {AppShellRoutes()}
              <Route path="residents/:residentId/record" element={<RecordMeasurement />} />
            </Route>
          </Routes>
        </AuthProvider>
      </TextSizeProvider>
    </BrowserRouter>
  )
}
