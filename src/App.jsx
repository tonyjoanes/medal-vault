import React, { useState, useEffect } from 'react'
import { useMedals } from './hooks/useMedals.js'
import StatsBar from './components/StatsBar.jsx'
import MedalGrid from './components/MedalGrid.jsx'
import MedalForm from './components/MedalForm.jsx'
import MedalDetail from './components/MedalDetail.jsx'
import StravaPanel from './components/StravaPanel.jsx'

export default function App() {
  const { medals, loading, error: dbError, addMedal, updateMedal, deleteMedal } = useMedals()

  useEffect(() => {
    if (window.location.pathname === '/strava-callback') {
      const code = new URLSearchParams(window.location.search).get('code')
      if (code) {
        fetch('/api/strava-token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code }),
        })
          .then((r) => r.json())
          .then((data) => {
            if (data.access_token) {
              localStorage.setItem('strava_token', data.access_token)
            }
            window.history.replaceState({}, '', '/')
          })
          .catch(() => {
            window.history.replaceState({}, '', '/')
          })
      }
    }
  }, [])

  const [showForm, setShowForm] = useState(false)
  const [editingMedal, setEditingMedal] = useState(null)
  const [selectedMedal, setSelectedMedal] = useState(null)
  const [showStravaPanel, setShowStravaPanel] = useState(false)
  const [prefilledData, setPrefilledData] = useState(null)
  const [saveError, setSaveError] = useState(null)

  function handleAddClick() {
    setEditingMedal(null)
    setPrefilledData(null)
    setShowForm(true)
  }

  function handleEditClick(medal) {
    setSelectedMedal(null)
    setEditingMedal(medal)
    setPrefilledData(null)
    setShowForm(true)
  }

  async function handleDeleteMedal(id) {
    try {
      await deleteMedal(id)
      setSelectedMedal(null)
    } catch (err) {
      setSaveError(err.message)
    }
  }

  async function handleSaveMedal(medal) {
    setSaveError(null)
    try {
      if (editingMedal) {
        await updateMedal(medal)
      } else {
        await addMedal(medal)
      }
      setShowForm(false)
      setEditingMedal(null)
      setPrefilledData(null)
    } catch (err) {
      setSaveError(err.message)
      throw err
    }
  }

  function handleCloseForm() {
    setShowForm(false)
    setEditingMedal(null)
    setPrefilledData(null)
  }

  function handleCardClick(medal) {
    setSelectedMedal(medal)
  }

  function handleCloseDetail() {
    setSelectedMedal(null)
  }

  function handleStravaImport(data) {
    setPrefilledData(data)
    setEditingMedal(null)
    setShowStravaPanel(false)
    setShowForm(true)
  }

  // Nav button shared styles
  const navBtnBase = {
    borderRadius: 10,
    padding: '8px 18px',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'DM Sans, sans-serif',
    transition: 'opacity 0.15s',
    border: 'none',
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0E0E0E' }}>
      {/* Nav */}
      <nav
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          background: 'rgba(14,14,14,0.92)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '0 24px',
            height: 60,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          {/* Logo */}
          <div
            style={{
              fontFamily: 'DM Sans, sans-serif',
              fontWeight: 700,
              fontSize: 20,
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              userSelect: 'none',
            }}
          >
            <span style={{ fontSize: 22 }}>🏅</span>
            <span>Medal Vault</span>
          </div>

          {/* Right actions */}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <button
              onClick={() => setShowStravaPanel(true)}
              style={{
                ...navBtnBase,
                background: '#FC4C02',
                color: '#fff',
              }}
            >
              Connect Strava
            </button>
            <button
              onClick={handleAddClick}
              style={{
                ...navBtnBase,
                background: '#FFD700',
                color: '#000',
              }}
            >
              + Add Medal
            </button>
          </div>
        </div>
      </nav>

      {/* Error toast */}
      {(saveError || dbError) && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 400,
            background: '#EF4444',
            color: '#fff',
            borderRadius: 10,
            padding: '12px 20px',
            fontSize: 14,
            fontWeight: 500,
            fontFamily: 'DM Sans, sans-serif',
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            maxWidth: 480,
          }}
        >
          <span style={{ flex: 1 }}>{saveError || dbError}</span>
          <button
            onClick={() => setSaveError(null)}
            style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 18, lineHeight: 1, padding: 0 }}
          >
            ×
          </button>
        </div>
      )}

      {/* Stats bar */}
      <StatsBar medals={medals} />

      {/* Medal grid */}
      <MedalGrid
        medals={medals}
        loading={loading}
        onCardClick={handleCardClick}
        onAddClick={handleAddClick}
      />

      {/* Medal Form modal */}
      {showForm && (
        <MedalForm
          editingMedal={editingMedal}
          prefilledData={prefilledData}
          onSave={handleSaveMedal}
          onClose={handleCloseForm}
        />
      )}

      {/* Medal Detail modal */}
      {selectedMedal && (
        <MedalDetail
          medal={selectedMedal}
          onClose={handleCloseDetail}
          onEdit={handleEditClick}
          onDelete={handleDeleteMedal}
        />
      )}

      {/* Strava slide-in panel */}
      {showStravaPanel && (
        <StravaPanel
          onImport={handleStravaImport}
          onClose={() => setShowStravaPanel(false)}
        />
      )}
    </div>
  )
}
