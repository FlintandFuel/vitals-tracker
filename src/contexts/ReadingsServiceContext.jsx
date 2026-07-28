import { createContext, useContext } from 'react'
import * as realReadingsService from '../services/readingsService'

/** Same swap-in-a-demo-implementation pattern as ResidentsServiceContext. */
const ReadingsServiceContext = createContext(realReadingsService)

export function ReadingsServiceProvider({ service, children }) {
  return (
    <ReadingsServiceContext.Provider value={service}>
      {children}
    </ReadingsServiceContext.Provider>
  )
}

export function useReadingsService() {
  return useContext(ReadingsServiceContext)
}
