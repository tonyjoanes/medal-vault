import { useState, useCallback } from 'react'

const TOKEN_KEY = 'strava_token'

export function useStrava() {
  const [token, setTokenState] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_KEY) || ''
    } catch {
      return ''
    }
  })
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function setToken(newToken) {
    try {
      if (newToken) {
        localStorage.setItem(TOKEN_KEY, newToken)
      } else {
        localStorage.removeItem(TOKEN_KEY)
      }
    } catch {
      // ignore
    }
    setTokenState(newToken)
  }

  const fetchActivities = useCallback(async (overrideToken) => {
    const t = overrideToken || token
    if (!t) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch(
        'https://www.strava.com/api/v3/athlete/activities?per_page=50',
        {
          headers: { Authorization: `Bearer ${t}` },
        }
      )
      if (!res.ok) {
        if (res.status === 401) {
          throw new Error('Invalid or expired token. Please reconnect.')
        }
        throw new Error(`Strava API error: ${res.status}`)
      }
      const data = await res.json()
      const runs = data.filter(
        (a) => a.type === 'Run' || a.sport_type === 'Run'
      )
      setActivities(runs)
    } catch (err) {
      setError(err.message || 'Failed to fetch activities.')
    } finally {
      setLoading(false)
    }
  }, [token])

  function disconnect() {
    setToken('')
    setActivities([])
    setError('')
  }

  return { token, setToken, activities, loading, error, fetchActivities, disconnect }
}
