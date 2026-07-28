import { readFileSync } from 'node:fs'
import { beforeAll, afterAll, beforeEach, describe, it } from 'vitest'
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from '@firebase/rules-unit-testing'
import { doc, setDoc, getDoc, updateDoc, deleteDoc, collection, addDoc } from 'firebase/firestore'

/**
 * Requires the Firestore emulator (`firebase emulators:exec --only
 * firestore "npx vitest run tests/firestore.rules.test.js"`) — see the
 * README's "Testing the security rules" section. Needs a JRE installed
 * locally; that's a Firebase emulator requirement, not this project's.
 */
const ORG_ID = 'test-org'

let testEnv

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'vitals-tracker-rules-test',
    firestore: {
      rules: readFileSync('firestore.rules', 'utf8'),
    },
  })
})

afterAll(async () => {
  await testEnv.cleanup()
})

beforeEach(async () => {
  await testEnv.clearFirestore()
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore()
    await setDoc(doc(db, 'organisations', ORG_ID), {
      name: 'Test Facility',
      signInMode: 'personal',
    })
    await setDoc(doc(db, 'organisations', ORG_ID, 'users', 'manager-uid'), {
      displayName: 'Manager',
      role: 'manager',
      active: true,
    })
    await setDoc(doc(db, 'organisations', ORG_ID, 'users', 'staff-uid'), {
      displayName: 'Staff',
      role: 'staff',
      active: true,
    })
    await setDoc(doc(db, 'organisations', ORG_ID, 'users', 'inactive-uid'), {
      displayName: 'Former staff',
      role: 'staff',
      active: false,
    })
  })
})

function contextFor(uid) {
  return testEnv.authenticatedContext(uid)
}

describe('unauthenticated access', () => {
  it('cannot read residents', async () => {
    const db = testEnv.unauthenticatedContext().firestore()
    await assertFails(getDoc(doc(db, 'organisations', ORG_ID, 'residents', 'r1')))
  })
})

describe('inactive users', () => {
  it('cannot read residents', async () => {
    const db = contextFor('inactive-uid').firestore()
    await assertFails(getDoc(doc(db, 'organisations', ORG_ID, 'residents', 'r1')))
  })
})

describe('residents', () => {
  it('an active staff member can create a valid resident', async () => {
    const db = contextFor('staff-uid').firestore()
    await assertSucceeds(
      addDoc(collection(db, 'organisations', ORG_ID, 'residents'), {
        fullName: 'Jane Doe',
        fullNameLower: 'jane doe',
        roomNumber: '4',
        status: 'active',
        lastReadingAt: null,
      }),
    )
  })

  it('rejects a resident missing a name', async () => {
    const db = contextFor('staff-uid').firestore()
    await assertFails(
      addDoc(collection(db, 'organisations', ORG_ID, 'residents'), {
        fullName: '',
        roomNumber: '4',
        status: 'active',
      }),
    )
  })

  it('staff cannot archive a resident (status change)', async () => {
    let residentId
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const ref = await addDoc(
        collection(context.firestore(), 'organisations', ORG_ID, 'residents'),
        { fullName: 'Jane Doe', roomNumber: '4', status: 'active' },
      )
      residentId = ref.id
    })
    const db = contextFor('staff-uid').firestore()
    await assertFails(
      updateDoc(doc(db, 'organisations', ORG_ID, 'residents', residentId), {
        status: 'archived',
      }),
    )
  })

  it('a manager can archive a resident', async () => {
    let residentId
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const ref = await addDoc(
        collection(context.firestore(), 'organisations', ORG_ID, 'residents'),
        { fullName: 'Jane Doe', roomNumber: '4', status: 'active' },
      )
      residentId = ref.id
    })
    const db = contextFor('manager-uid').firestore()
    await assertSucceeds(
      updateDoc(doc(db, 'organisations', ORG_ID, 'residents', residentId), {
        status: 'archived',
      }),
    )
  })

  it('never allows deleting a resident', async () => {
    let residentId
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const ref = await addDoc(
        collection(context.firestore(), 'organisations', ORG_ID, 'residents'),
        { fullName: 'Jane Doe', roomNumber: '4', status: 'active' },
      )
      residentId = ref.id
    })
    const db = contextFor('manager-uid').firestore()
    await assertFails(deleteDoc(doc(db, 'organisations', ORG_ID, 'residents', residentId)))
  })
})

describe('readings', () => {
  let residentId

  beforeEach(async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const ref = await addDoc(
        collection(context.firestore(), 'organisations', ORG_ID, 'residents'),
        { fullName: 'Jane Doe', roomNumber: '4', status: 'active' },
      )
      residentId = ref.id
    })
  })

  it('accepts an in-range reading attributed to the signed-in staff member', async () => {
    const db = contextFor('staff-uid').firestore()
    await assertSucceeds(
      addDoc(
        collection(db, 'organisations', ORG_ID, 'residents', residentId, 'readings'),
        { systolic: 120, diastolic: 80, pulse: 70, recordedBy: 'staff-uid' },
      ),
    )
  })

  it('rejects a systolic value out of range', async () => {
    const db = contextFor('staff-uid').firestore()
    await assertFails(
      addDoc(
        collection(db, 'organisations', ORG_ID, 'residents', residentId, 'readings'),
        { systolic: 500, diastolic: 80, pulse: 70, recordedBy: 'staff-uid' },
      ),
    )
  })

  it('rejects a reading attributed to someone else in personal mode', async () => {
    const db = contextFor('staff-uid').firestore()
    await assertFails(
      addDoc(
        collection(db, 'organisations', ORG_ID, 'residents', residentId, 'readings'),
        { systolic: 120, diastolic: 80, pulse: 70, recordedBy: 'manager-uid' },
      ),
    )
  })
})

describe('staff management', () => {
  it('staff cannot write another user document', async () => {
    const db = contextFor('staff-uid').firestore()
    await assertFails(
      setDoc(doc(db, 'organisations', ORG_ID, 'users', 'new-uid'), {
        displayName: 'New person',
        role: 'staff',
        active: true,
      }),
    )
  })

  it('a manager can add a staff user document', async () => {
    const db = contextFor('manager-uid').firestore()
    await assertSucceeds(
      setDoc(doc(db, 'organisations', ORG_ID, 'users', 'new-uid'), {
        displayName: 'New person',
        role: 'staff',
        active: true,
      }),
    )
  })
})
