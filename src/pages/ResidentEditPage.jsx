import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useResidentsService } from '../contexts/ResidentsServiceContext'
import ResidentForm from './ResidentForm'
import PageHeader from '../components/layout/PageHeader'
import PlainMessage from '../components/ui/PlainMessage'

export default function ResidentEditPage() {
  const { residentId } = useParams()
  const { subscribeToResident } = useResidentsService()
  const [resident, setResident] = useState(undefined)

  useEffect(() => {
    return subscribeToResident(residentId, setResident)
  }, [subscribeToResident, residentId])

  if (!resident) {
    return (
      <div>
        <PageHeader title="Edit person" back />
        <PlainMessage>Loading this person's details…</PlainMessage>
      </div>
    )
  }

  return <ResidentForm mode="edit" resident={resident} />
}
