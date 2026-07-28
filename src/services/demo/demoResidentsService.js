import { createDemoCollection, makeDemoId } from './demoStore'

function daysAgo(n) {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000)
}

function seedResident(fullName, roomNumber, lastReadingDaysAgo, measurementIntervalDays = 7) {
  return {
    id: makeDemoId(),
    fullName,
    fullNameLower: fullName.toLowerCase(),
    roomNumber,
    dateOfBirth: null,
    admissionDate: null,
    notes: '',
    measurementIntervalDays,
    status: 'active',
    lastReadingAt: lastReadingDaysAgo == null ? null : daysAgo(lastReadingDaysAgo),
    createdAt: daysAgo(200),
    createdBy: 'demo',
    updatedAt: daysAgo(0),
  }
}

const collection = createDemoCollection([
  seedResident('Nomvula Dlamini', 'Room 4', 0),
  seedResident('Piet van der Merwe', 'Room 7', 2),
  seedResident('Elsie Botha', 'Room 12', 8),
  seedResident('Themba Nkosi', 'Room 3', 20),
  seedResident('Margaret Adams', 'Room 9', null),
  seedResident('Johannes Pretorius', 'Room 1', 5, 14),
])

export function subscribeToResidents({ includeArchived = false } = {}, onChange) {
  return collection.subscribe((rows) => {
    onChange(includeArchived ? rows : rows.filter((r) => r.status === 'active'))
  })
}

export function subscribeToResident(residentId, onChange) {
  return collection.subscribe((rows) => {
    onChange(rows.find((r) => r.id === residentId) || null)
  })
}

export async function addResident({
  fullName,
  roomNumber,
  dateOfBirth,
  admissionDate,
  notes,
  measurementIntervalDays,
}) {
  return collection.insert({
    id: makeDemoId(),
    fullName: fullName.trim(),
    fullNameLower: fullName.trim().toLowerCase(),
    roomNumber: roomNumber.trim(),
    dateOfBirth: dateOfBirth || null,
    admissionDate: admissionDate || null,
    notes: notes || '',
    measurementIntervalDays: measurementIntervalDays || 7,
    status: 'active',
    lastReadingAt: null,
    createdAt: new Date(),
    createdBy: 'demo',
    updatedAt: new Date(),
  })
}

export async function updateResident(residentId, fields) {
  const patch = { ...fields, updatedAt: new Date() }
  if (fields.fullName) patch.fullNameLower = fields.fullName.trim().toLowerCase()
  collection.update(residentId, patch)
}

export async function archiveResident(residentId) {
  collection.update(residentId, { status: 'archived', updatedAt: new Date() })
}

export async function restoreResident(residentId) {
  collection.update(residentId, { status: 'active', updatedAt: new Date() })
}

/** Lets demoReadingsService look up a seeded resident's generated id by
 * name, since that id isn't known until this module assigns it. */
export function findDemoResidentIdByName(fullName) {
  return collection.getAll().find((r) => r.fullName === fullName)?.id
}

/** Mirrors the real readingsService: bumps `lastReadingAt` only forward,
 * so a backdated demo reading never regresses status. */
export function bumpLastReadingIfNewer(residentId, takenAt) {
  const resident = collection.getAll().find((r) => r.id === residentId)
  if (resident && (!resident.lastReadingAt || takenAt > resident.lastReadingAt)) {
    collection.update(residentId, { lastReadingAt: takenAt, updatedAt: new Date() })
  }
}
