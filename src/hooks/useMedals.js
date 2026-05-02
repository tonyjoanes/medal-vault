import { useState, useEffect } from 'react'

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

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
      }
    }
  } catch {
    // ignore parse errors
  }
  return SAMPLE_MEDALS
}

function saveToStorage(medals) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(medals))
  } catch {
    // ignore storage errors
  }
}

export function useMedals() {
  const [medals, setMedals] = useState(() => loadFromStorage())

  useEffect(() => {
    saveToStorage(medals)
  }, [medals])

  function addMedal(medal) {
    const newMedal = {
      ...medal,
      id: medal.id || crypto.randomUUID(),
      created_at: medal.created_at || new Date().toISOString(),
    }
    setMedals((prev) => [newMedal, ...prev])
  }

  function updateMedal(updatedMedal) {
    setMedals((prev) =>
      prev.map((m) => (m.id === updatedMedal.id ? updatedMedal : m))
    )
  }

  function deleteMedal(id) {
    setMedals((prev) => prev.filter((m) => m.id !== id))
  }

  return { medals, addMedal, updateMedal, deleteMedal }
}
