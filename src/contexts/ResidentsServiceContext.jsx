import { createContext, useContext } from 'react'
import * as realResidentsService from '../services/residentsService'

/**
 * Pages call `useResidentsService()` rather than importing
 * residentsService directly, so the demo experience (src/demo/) can swap
 * in an in-memory implementation with the exact same shape — no page
 * needs to know whether it's live or a demo.
 */
const ResidentsServiceContext = createContext(realResidentsService)

export function ResidentsServiceProvider({ service, children }) {
  return (
    <ResidentsServiceContext.Provider value={service}>
      {children}
    </ResidentsServiceContext.Provider>
  )
}

export function useResidentsService() {
  return useContext(ResidentsServiceContext)
}
