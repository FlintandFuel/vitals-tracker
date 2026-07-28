/**
 * A nurse working down a list of forty residents must not be sent back
 * to the top each time they open and close someone's page (PART 1B).
 * React unmounts the list on navigation, so its scroll position has to
 * be remembered somewhere outside the component itself.
 */
const positions = new Map()

export function saveScrollPosition(key, value) {
  positions.set(key, value)
}

export function getScrollPosition(key) {
  return positions.get(key) || 0
}
