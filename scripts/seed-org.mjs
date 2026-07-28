#!/usr/bin/env node
/**
 * One-time bootstrap: creates the first organisation document and the
 * first manager account. Needed because the app deliberately has no
 * open sign-up (PART 3) — after this runs once, that manager adds every
 * other staff member from Settings.
 *
 * Usage:
 *   1. Download a service account key from Firebase console > Project
 *      settings > Service accounts > Generate new private key.
 *   2. Save it as serviceAccountKey.json in the project root (gitignored).
 *   3. npm run seed -- --facility "Facility Name" --managerEmail you@example.com --managerName "Your Name" --managerPassword "temporary-password"
 */
import { readFileSync } from 'node:fs'
import { initializeApp, cert } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'

function parseArgs() {
  const args = {}
  const argv = process.argv.slice(2)
  for (let i = 0; i < argv.length; i += 2) {
    args[argv[i].replace(/^--/, '')] = argv[i + 1]
  }
  return args
}

const args = parseArgs()
const orgId = args.orgId || 'main'
const facility = args.facility
const managerEmail = args.managerEmail
const managerName = args.managerName
const managerPassword = args.managerPassword

if (!facility || !managerEmail || !managerName || !managerPassword) {
  console.error(
    'Usage: npm run seed -- --facility "Name" --managerEmail you@example.com --managerName "Your Name" --managerPassword "temporary-password" [--orgId main]',
  )
  process.exit(1)
}

const serviceAccount = JSON.parse(readFileSync('serviceAccountKey.json', 'utf8'))
initializeApp({ credential: cert(serviceAccount) })

const auth = getAuth()
const db = getFirestore()

async function main() {
  let userRecord
  try {
    userRecord = await auth.getUserByEmail(managerEmail)
    console.log(`Using existing Firebase Auth account for ${managerEmail}.`)
  } catch {
    userRecord = await auth.createUser({
      email: managerEmail,
      password: managerPassword,
      displayName: managerName,
    })
    console.log(`Created Firebase Auth account for ${managerEmail}.`)
  }

  await db.doc(`organisations/${orgId}`).set({
    name: facility,
    timezone: 'Africa/Johannesburg',
    signInMode: 'personal',
    createdAt: Timestamp.now(),
  })

  await db.doc(`organisations/${orgId}/users/${userRecord.uid}`).set({
    displayName: managerName,
    email: managerEmail,
    role: 'manager',
    active: true,
    createdAt: Timestamp.now(),
  })

  console.log(`\nDone. Organisation "${facility}" (${orgId}) is ready.`)
  console.log(`Sign in at the app with:\n  Email: ${managerEmail}\n  Password: ${managerPassword}`)
  console.log('\nChange this password after first sign-in if it was shared over an insecure channel.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
