/**
 * A tiny in-memory pub-sub standing in for Firestore's onSnapshot, used
 * only by the demo services. Nothing here ever touches the network —
 * that's the whole point of "View a demo": a facility can see the app
 * with realistic sample data before any real account exists.
 */
let nextId = 1000

export function makeDemoId() {
  nextId += 1
  return `demo-${nextId}`
}

export function createDemoCollection(seedRows) {
  let rows = seedRows
  const listeners = new Set()

  function notify() {
    for (const listener of listeners) listener(rows)
  }

  return {
    subscribe(listener) {
      listeners.add(listener)
      listener(rows)
      return () => listeners.delete(listener)
    },
    getAll() {
      return rows
    },
    insert(row) {
      rows = [...rows, row]
      notify()
      return row
    },
    update(id, patch) {
      rows = rows.map((row) => (row.id === id ? { ...row, ...patch } : row))
      notify()
    },
  }
}
