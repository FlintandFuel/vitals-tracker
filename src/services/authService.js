import { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'
import { auth, db, ORG_ID } from '../firebase/client'

const googleProvider = new GoogleAuthProvider()

export function subscribeToAuthUser(onChange) {
  return onAuthStateChanged(auth, onChange)
}

// Popup, not a redirect: signInWithRedirect depends on a cross-origin
// storage relay through `authDomain` that recent Chrome versions often
// block on localhost (third-party storage partitioning), returning
// silently with no result. A popup talks to the app directly over
// postMessage while both windows are open, so it doesn't hit that.
export async function signInWithGoogle() {
  await signInWithPopup(auth, googleProvider)
}

export async function signOutStaff() {
  await signOut(auth)
}

/**
 * A signed-in Firebase account only has access once a manager has added a
 * matching, active user document under this organisation (PART 3 — no
 * open sign-up). Callers see `null` for "no document yet".
 */
export function subscribeToOrgUser(uid, onChange) {
  const ref = doc(db, 'organisations', ORG_ID, 'users', uid)
  return onSnapshot(ref, (snap) => {
    onChange(snap.exists() ? { id: snap.id, ...snap.data() } : null)
  })
}
