import { useEffect, useState } from 'react'
import { api } from './api'
import type { OwnerReport } from './api'

export const formatCount = new Intl.NumberFormat('en-IN').format

export function useOwnerReport(days: number) {
  const [report, setReport] = useState<OwnerReport>()
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let active = true
    let inFlight = false
    async function load() {
      if (inFlight) return
      inFlight = true
      try {
        const next = await api.ownerReport(days)
        if (active) {
          setReport(next)
          setError('')
        }
      } catch (failure) {
        if (active) setError(failure instanceof Error ? failure.message : 'Could not load the report.')
      } finally {
        inFlight = false
      }
    }

    void load()
    const timer = window.setInterval(() => { if (!document.hidden) void load() }, 15000)
    const onVisibility = () => { if (!document.hidden) void load() }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      active = false
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [days, revision])

  return { report: report?.days === days ? report : undefined, error, refresh: () => setRevision((value) => value + 1) }
}
