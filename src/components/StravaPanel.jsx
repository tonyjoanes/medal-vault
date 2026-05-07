import React, { useEffect, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { Browser } from '@capacitor/browser'
import { App as CapApp } from '@capacitor/app'
import { useStrava } from '../hooks/useStrava.js'
import { deriveDistance, formatMovingTime, formatDistanceKm, buildStravaAuthUrl } from '../lib/strava.js'

function formatActivityDate(dateStr) {
  if (!dateStr) return ''
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  } catch { return dateStr }
}

export default function StravaPanel({ onImport, onClose }) {
  const { token, setToken, activities, loading, error, fetchActivities, disconnect } = useStrava()
  const [tokenInput, setTokenInput] = useState('')
  const [tokenFocused, setTokenFocused] = useState(false)
  const [activitySearch, setActivitySearch] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)

  useEffect(() => {
    if (token) fetchActivities()
  }, [])

  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function handleConnect() {
    if (!tokenInput.trim()) return
    setToken(tokenInput.trim())
    fetchActivities(tokenInput.trim())
    setTokenInput('')
  }

  async function exchangeCode(code) {
    const base = import.meta.env.VITE_API_BASE_URL || ''
    try {
      const res = await fetch(`${base}/api/strava-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      })
      const data = await res.json()
      if (data.access_token) {
        setToken(data.access_token)
        fetchActivities(data.access_token)
      }
    } catch (err) {
      // error surfaced via existing Strava error state
    }
  }

  async function handleOAuth() {
    const clientId = import.meta.env.VITE_STRAVA_CLIENT_ID
    if (!clientId) {
      alert('VITE_STRAVA_CLIENT_ID is not configured. Add it to .env.local.')
      return
    }

    const isNative = Capacitor.isNativePlatform()
    const redirectUri = isNative
      ? 'medalvault://strava-callback'
      : `${window.location.origin}/strava-callback`

    const authUrl = buildStravaAuthUrl(clientId, redirectUri)

    if (isNative) {
      await Browser.open({ url: authUrl })
      const handle = await CapApp.addListener('appUrlOpen', async (event) => {
        if (event.url.startsWith('medalvault://strava-callback')) {
          await handle.remove()
          await Browser.close()
          const code = new URL(event.url).searchParams.get('code')
          if (code) await exchangeCode(code)
        }
      })
    } else {
      window.location.href = authUrl
    }
  }

  function handleDisconnect() {
    disconnect()
  }

  function handleImport(activity) {
    const data = {
      race_name: activity.name,
      distance: deriveDistance(activity.distance),
      race_date: activity.start_date_local ? activity.start_date_local.split('T')[0] : '',
      finish_time: activity.moving_time ? formatMovingTime(activity.moving_time) : '',
      elevation_gain_m: activity.total_elevation_gain != null ? Math.round(activity.total_elevation_gain) : null,
      location: [activity.location_city, activity.location_country].filter(Boolean).join(', '),
      strava_activity_id: String(activity.id),
      strava_activity_url: `https://www.strava.com/activities/${activity.id}`,
      category: 'Road',
      color: '#FFD700',
    }
    onImport(data)
  }

  const filteredActivities = activities.filter((a) =>
    !activitySearch.trim() || (a.name || '').toLowerCase().includes(activitySearch.toLowerCase())
  )

  const inputBase = {
    width: '100%',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: 8,
    padding: '9px 12px',
    color: '#fff',
    fontFamily: 'DM Sans, sans-serif',
    fontSize: 14,
    outline: 'none',
    transition: 'border-color 0.15s',
  }

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 250,
          background: 'rgba(0,0,0,0.5)',
        }}
      />

      {/* Panel */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          zIndex: 260,
          width: '100%',
          maxWidth: 420,
          background: '#141414',
          borderLeft: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-20px 0 60px rgba(0,0,0,0.5)',
          animation: 'slideIn 0.22s ease',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid rgba(255,255,255,0.07)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#FC4C02">
              <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
            </svg>
            <span style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 700, fontSize: 16, color: '#fff' }}>
              {token ? 'Strava Activities' : 'Connect Strava'}
            </span>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.07)',
              border: 'none',
              borderRadius: '50%',
              width: 32,
              height: 32,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#fff',
              fontSize: 16,
              fontFamily: 'DM Sans, sans-serif',
            }}
            aria-label="Close Strava panel"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
          {!token ? (
            /* Not connected */
            <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
              <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.55)', lineHeight: 1.6 }}>
                Connect your Strava account to browse recent runs and import them as medals with a single click.
              </p>

              {/* Option A: Token paste */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>
                  Option A — Paste access token
                </div>
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', lineHeight: 1.5 }}>
                  Generate a token at{' '}
                  <span style={{ color: '#FC4C02' }}>strava.com/settings/api</span>
                  {' '}and paste it below.
                </p>
                <input
                  type="text"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="Paste Strava access token..."
                  onFocus={() => setTokenFocused(true)}
                  onBlur={() => setTokenFocused(false)}
                  style={{ ...inputBase, borderColor: tokenFocused ? '#FC4C02' : 'rgba(255,255,255,0.12)' }}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleConnect() }}
                />
                <button
                  onClick={handleConnect}
                  disabled={!tokenInput.trim()}
                  style={{
                    background: tokenInput.trim() ? '#FC4C02' : 'rgba(252,76,2,0.3)',
                    border: 'none',
                    color: tokenInput.trim() ? '#fff' : 'rgba(255,255,255,0.4)',
                    borderRadius: 8,
                    padding: '10px',
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: tokenInput.trim() ? 'pointer' : 'not-allowed',
                    fontFamily: 'DM Sans, sans-serif',
                  }}
                >
                  Connect
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
                <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>or</span>
                <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
              </div>

              {/* Option B: OAuth */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>
                  Option B — OAuth (recommended)
                </div>
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', lineHeight: 1.5 }}>
                  Authorise Medal Vault directly with Strava. Requires{' '}
                  <span style={{ color: '#FC4C02' }}>VITE_STRAVA_CLIENT_ID</span>
                  {' '}in .env.local and the api/strava-token.js edge function deployed.
                </p>
                <button
                  onClick={handleOAuth}
                  style={{
                    background: '#FC4C02',
                    border: 'none',
                    color: '#fff',
                    borderRadius: 8,
                    padding: '10px',
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'DM Sans, sans-serif',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="#fff">
                    <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
                  </svg>
                  Authorise with Strava
                </button>
              </div>
            </div>
          ) : (
            /* Connected */
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Controls */}
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => fetchActivities()}
                  disabled={loading}
                  style={{
                    flex: 1,
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'rgba(255,255,255,0.7)',
                    borderRadius: 8,
                    padding: '8px',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontFamily: 'DM Sans, sans-serif',
                  }}
                >
                  {loading ? 'Loading…' : '↻ Refresh'}
                </button>
                <button
                  onClick={handleDisconnect}
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: '1px solid rgba(239,68,68,0.4)',
                    color: '#EF4444',
                    borderRadius: 8,
                    padding: '8px',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'DM Sans, sans-serif',
                  }}
                >
                  Disconnect
                </button>
              </div>

              {/* Search */}
              <input
                type="text"
                value={activitySearch}
                onChange={(e) => setActivitySearch(e.target.value)}
                placeholder="Filter by activity name..."
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                style={{ ...inputBase, borderColor: searchFocused ? '#FC4C02' : 'rgba(255,255,255,0.12)' }}
              />

              {/* Error */}
              {error && (
                <div style={{
                  background: 'rgba(239,68,68,0.1)',
                  border: '1px solid rgba(239,68,68,0.3)',
                  borderRadius: 8,
                  padding: '10px 14px',
                  fontSize: 13,
                  color: '#EF4444',
                }}>
                  {error}
                </div>
              )}

              {/* Loading skeleton */}
              {loading && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} style={{
                      height: 72,
                      background: 'rgba(255,255,255,0.04)',
                      borderRadius: 10,
                      animation: 'pulse 1.5s ease-in-out infinite',
                    }} />
                  ))}
                </div>
              )}

              {/* Activity list */}
              {!loading && filteredActivities.length === 0 && !error && (
                <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.35)', textAlign: 'center', padding: '32px 0' }}>
                  {activities.length === 0 ? 'No runs found on Strava.' : 'No activities match your search.'}
                </div>
              )}

              {!loading && filteredActivities.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {filteredActivities.map((activity) => (
                    <div
                      key={activity.id}
                      style={{
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.07)',
                        borderRadius: 10,
                        padding: '12px 14px',
                        display: 'flex',
                        gap: 12,
                        alignItems: 'center',
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {activity.name}
                        </div>
                        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                          <span>{formatActivityDate(activity.start_date_local)}</span>
                          <span>{formatDistanceKm(activity.distance)}</span>
                          {activity.moving_time && <span>{formatMovingTime(activity.moving_time)}</span>}
                          {activity.total_elevation_gain != null && (
                            <span>↑{Math.round(activity.total_elevation_gain)}m</span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleImport(activity)}
                        style={{
                          background: '#FC4C02',
                          border: 'none',
                          color: '#fff',
                          borderRadius: 7,
                          padding: '6px 12px',
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                          fontFamily: 'DM Sans, sans-serif',
                          flexShrink: 0,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Import
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.7; }
        }
      `}</style>
    </>
  )
}
