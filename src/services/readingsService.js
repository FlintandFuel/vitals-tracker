import {
  collection,
  doc,
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp,
  runTransaction,
  Timestamp,
} from 'firebase/firestore'
import { db, ORG_ID } from '../firebase/client'

function residentDoc(residentId) {
  return doc(db, 'organisations', ORG_ID, 'residents', residentId)
}

function readingsCollection(residentId) {
  return collection(db, 'organisations', ORG_ID, 'residents', residentId, 'readings')
}

// Cap the initial history query rather than loading a resident's entire
// history (PART 1B) — a "Show more" button can raise this later.
const HISTORY_PAGE_SIZE = 100

export function subscribeToReadings(residentId, onChange, onError) {
  const q = query(readingsCollection(residentId), orderBy('takenAt', 'desc'), limit(HISTORY_PAGE_SIZE))
  return onSnapshot(
    q,
    (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

/**
 * Writes the reading and, in the same transaction, bumps the resident's
 * denormalised `lastReadingAt` (PART 4) — but only forward, so recording
 * a backdated reading (via "Choose a date") never regresses the
 * resident's due/overdue status.
 */
export async function addReading(residentId, { takenAt, systolic, diastolic, pulse, position, arm, note, recordedByUid, recordedByName }) {
  const takenAtTimestamp = Timestamp.fromDate(takenAt)
  const residentRef = residentDoc(residentId)
  const readingRef = doc(readingsCollection(residentId))

  await runTransaction(db, async (transaction) => {
    const residentSnap = await transaction.get(residentRef)
    const currentLastReadingAt = residentSnap.data()?.lastReadingAt

    transaction.set(readingRef, {
      takenAt: takenAtTimestamp,
      systolic,
      diastolic,
      pulse,
      position: position || null,
      arm: arm || null,
      note: note || '',
      recordedBy: recordedByUid,
      recordedByName,
      source: 'manual',
      amended: false,
      amendments: [],
      status: 'active',
      createdAt: serverTimestamp(),
    })

    if (!currentLastReadingAt || takenAtTimestamp.toMillis() > currentLastReadingAt.toMillis()) {
      transaction.update(residentRef, { lastReadingAt: takenAtTimestamp, updatedAt: serverTimestamp() })
    }
  })

  return readingRef.id
}
