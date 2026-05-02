import { useState, useEffect, useRef } from 'react'
import { supabase, isConfigured } from '../lib/supabase.js'
import { uploadPhoto, deletePhoto } from '../lib/storage.js'

const STORAGE_KEY = 'medal_vault_medals'

const SAMPLE_MEDALS = [
  {
    id: '1',
    race_name: 'London Marathon 2024',
    distance: 'Marathon',
    category: 'Road',
    race_date: '2024-04-21',
    location: 'London, UK',
    finish_time: '3:52:14',
    pace: '8:53 /mi',
    elevation_gain_m: 89,
    position: '14,231st',
    notes: 'First London Marathon. Incredible atmosphere through Tower Bridge.',
    color: '#FFD700',
    photo_url: '',
    strava_activity_id: '',
    strava_activity_url: '',
    created_at: new Date().toISOString(),
  },
  {
    id: '2',
    race_name: 'Brighton Half Marathon',
    distance: 'Half Marathon',
    category: 'Road',
    race_date: '2024-02-25',
    location: 'Brighton, UK',
    finish_time: '1:44:38',
    pace: '7:59 /mi',
    elevation_gain_m: 45,
    position: '312nd',
    notes: 'Coastal route, brilliant views. PB by 4 minutes!',
    color: '#C0C0C0',
    photo_url: '',
    strava_activity_id: '12345678',
    strava_activity_url: 'https://www.strava.com/activities/12345678',
    created_at: new Date().toISOString(),
  },
  {
    id: '3',
    race_name: 'Parkrun Bushy Park',
    distance: '5K',
    category: 'Road',
    race_date: '2024-03-09',
    location: 'Teddington, UK',
    finish_time: '22:15',
    pace: '7:10 /mi',
    elevation_gain_m: 8,
    position: '45th',
    notes: 'Weekly parkrun. New course PB.',
    color: '#10B981',
    photo_url: '',
    strava_activity_id: '',
    strava_activity_url: '',
    created_at: new Date().toISOString(),
  },
]

function lsLoad() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch { /* ignore */ }
  return SAMPLE_MEDALS
}

function lsSave(medals) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(medals)) } catch { /* ignore */ }
}

function isBase64(url) {
  return typeof url === 'string' && url.startsWith('data:')
}

function isStorageUrl(url) {
  return typeof url === 'string' && url.length > 0 && !isBase64(url)
}

export function useMedals() {
  const [medals, setMedals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const medalsRef = useRef(medals)
  medalsRef.current = medals

  useEffect(() => {
    if (isConfigured) {
      fetchFromSupabase()
    } else {
      setMedals(lsLoad())
      setLoading(false)
    }
  }, [])

  async function fetchFromSupabase() {
    setLoading(true)
    setError(null)
    try {
      const { data, error: err } = await supabase
        .from('medals')
        .select('*')
        .order('race_date', { ascending: false })
      if (err) throw new Error(err.message)
      setMedals(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function addMedal(medal) {
    const newMedal = {
      ...medal,
      id: medal.id || crypto.randomUUID(),
      created_at: medal.created_at || new Date().toISOString(),
    }

    if (isConfigured) {
      let photoUrl = newMedal.photo_url
      if (isBase64(photoUrl)) {
        photoUrl = await uploadPhoto(photoUrl, newMedal.id)
      }
      const { data, error: err } = await supabase
        .from('medals')
        .insert([{ ...newMedal, photo_url: photoUrl }])
        .select()
        .single()
      if (err) throw new Error(err.message)
      setMedals((prev) => [data, ...prev])
    } else {
      setMedals((prev) => {
        const next = [newMedal, ...prev]
        lsSave(next)
        return next
      })
    }
  }

  async function updateMedal(updatedMedal) {
    if (isConfigured) {
      const old = medalsRef.current.find((m) => m.id === updatedMedal.id)
      let photoUrl = updatedMedal.photo_url

      if (isBase64(photoUrl)) {
        if (isStorageUrl(old?.photo_url)) await deletePhoto(old.photo_url)
        photoUrl = await uploadPhoto(photoUrl, updatedMedal.id)
      } else if (!photoUrl && isStorageUrl(old?.photo_url)) {
        await deletePhoto(old.photo_url)
      }

      const { data, error: err } = await supabase
        .from('medals')
        .update({ ...updatedMedal, photo_url: photoUrl })
        .eq('id', updatedMedal.id)
        .select()
        .single()
      if (err) throw new Error(err.message)
      setMedals((prev) => prev.map((m) => (m.id === data.id ? data : m)))
    } else {
      setMedals((prev) => {
        const next = prev.map((m) => (m.id === updatedMedal.id ? updatedMedal : m))
        lsSave(next)
        return next
      })
    }
  }

  async function deleteMedal(id) {
    if (isConfigured) {
      const medal = medalsRef.current.find((m) => m.id === id)
      if (isStorageUrl(medal?.photo_url)) await deletePhoto(medal.photo_url)
      const { error: err } = await supabase.from('medals').delete().eq('id', id)
      if (err) throw new Error(err.message)
      setMedals((prev) => prev.filter((m) => m.id !== id))
    } else {
      setMedals((prev) => {
        const next = prev.filter((m) => m.id !== id)
        lsSave(next)
        return next
      })
    }
  }

  return { medals, loading, error, addMedal, updateMedal, deleteMedal }
}
