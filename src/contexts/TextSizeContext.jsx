import { createContext, useContext, useEffect, useState } from 'react'

const STORAGE_KEY = 'vitals-tracker.textSize'
export const TEXT_SIZES = ['normal', 'large', 'extra-large']
const LABELS = { normal: 'Normal', large: 'Large', 'extra-large': 'Extra large' }

const TextSizeContext = createContext(null)

/**
 * Some staff won't know how to change text size in their phone's own
 * settings (PART 1), so the app provides its own, scaling the root
 * font-size via `data-text-size` on <html> (see src/index.css).
 */
export function TextSizeProvider({ children }) {
  const [size, setSize] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    return TEXT_SIZES.includes(stored) ? stored : 'normal'
  })

  useEffect(() => {
    document.documentElement.dataset.textSize = size
    localStorage.setItem(STORAGE_KEY, size)
  }, [size])

  return (
    <TextSizeContext.Provider value={{ size, setSize, labels: LABELS }}>
      {children}
    </TextSizeContext.Provider>
  )
}

export function useTextSize() {
  const ctx = useContext(TextSizeContext)
  if (!ctx) throw new Error('useTextSize must be used within a TextSizeProvider')
  return ctx
}
