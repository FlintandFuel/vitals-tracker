import {
  collection,
  doc,
  addDoc,
  updateDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore'
import { db, ORG_ID } from '../firebase/client'
import { DEFAULT_MEASUREMENT_INTERVAL_DAYS } from '../config/schedule'

function residentsCollection() {
  return collection(db, 'organisations', ORG_ID, 'residents')
}

function residentDoc(residentId) {
  return doc(db, 'organisations', ORG_ID, 'residents', residentId)
}

/**
 * Live listener, not a one-off fetch — with several staff recording at
 * once the list must stay current (PART 4). Residents and readings are
 * never deleted from the client (PART 4), so this only ever filters by
 * `status`.
 */
export function subscribeToResidents({ includeArchived = false } = {}, onChange, onError) {
  const q = includeArchived
    ? query(residentsCollection(), orderBy('fullNameLower'))
    : query(
        residentsCollection(),
        where('status', '==', 'active'),
        orderBy('fullNameLower'),
      )
  return onSnapshot(
    q,
    (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

/** Single-resident live listener for the detail and edit screens. */
export function subscribeToResident(residentId, onChange, onError) {
  return onSnapshot(
    residentDoc(residentId),
    (snap) => onChange(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError,
  )
}

export async function addResident({
  fullName,
  roomNumber,
  dateOfBirth,
  admissionDate,
  notes,
  measurementIntervalDays,
  createdByUid,
}) {
  return addDoc(residentsCollection(), {
    fullName: fullName.trim(),
    fullNameLower: fullName.trim().toLowerCase(),
    roomNumber: roomNumber.trim(),
    dateOfBirth: dateOfBirth || null,
    admissionDate: admissionDate || null,
    notes: notes || '',
    measurementIntervalDays: measurementIntervalDays || DEFAULT_MEASUREMENT_INTERVAL_DAYS,
    status: 'active',
    lastReadingAt: null,
    createdAt: serverTimestamp(),
    createdBy: createdByUid,
    updatedAt: serverTimestamp(),
  })
}

export async function updateResident(residentId, fields) {
  const patch = { ...fields, updatedAt: serverTimestamp() }
  if (fields.fullName) patch.fullNameLower = fields.fullName.trim().toLowerCase()
  return updateDoc(residentDoc(residentId), patch)
}

export async function archiveResident(residentId) {
  return updateDoc(residentDoc(residentId), {
    status: 'archived',
    updatedAt: serverTimestamp(),
  })
}

export async function restoreResident(residentId) {
  return updateDoc(residentDoc(residentId), {
    status: 'active',
    updatedAt: serverTimestamp(),
  })
}
