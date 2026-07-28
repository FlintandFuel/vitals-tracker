/**
 * After saving, a screen navigates back with `navigate(-1)` (real history
 * back) rather than pushing a fresh entry — that way the "Back" button one
 * level up still needs exactly one tap to reach the list (PART 1B), instead
 * of landing on a stale form. Router location `state` can't carry the
 * confirmation message in that case (we're returning to an entry that
 * already existed), so it's stashed here and picked up on arrival instead.
 */
let pending = null

export function setPendingConfirmation(value) {
  pending = value
}

export function takePendingConfirmation() {
  const value = pending
  pending = null
  return value
}
