import { createContext, useContext } from 'react'

/** The AppShell's scrollable <main> — pages read this to save/restore
 * their own scroll position across navigation (PART 1B). */
const ScrollContainerContext = createContext(null)

export const ScrollContainerProvider = ScrollContainerContext.Provider

export function useScrollContainer() {
  return useContext(ScrollContainerContext)
}
