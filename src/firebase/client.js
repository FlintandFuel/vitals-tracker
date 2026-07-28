import { initializeApp } from 'firebase/app'
import {
  initializeAuth,
  browserLocalPersistence,
  indexedDBLocalPersistence,
  browserPopupRedirectResolver,
} from 'firebase/auth'
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

/**
 * Every resident, staff member and reading in this deployment lives under
 * one organisation document, even with a single facility (PART 4). Fixed
 * per deployment via env var rather than discovered at runtime.
 */
export const ORG_ID = import.meta.env.VITE_ORG_ID

export const app = initializeApp(firebaseConfig)

// Never sign the user out on app resume (PART 1B) — persistence survives
// closing the browser/PWA, not just the tab. `popupRedirectResolver` has
// to be explicit here: `initializeAuth` (unlike the default `getAuth()`)
// doesn't wire one in automatically, and Google sign-in's redirect
// round-trip silently fails without it.
export const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence],
  popupRedirectResolver: browserPopupRedirectResolver,
})

// Multi-tab offline persistence so the shared ward tablet and a nurse's
// phone both work fully offline and sync when the connection returns
// (PART 4, "Offline support — required").
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager(),
  }),
})
