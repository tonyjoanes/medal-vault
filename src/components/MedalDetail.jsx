import React, { useEffect, useState } from 'react'

const distanceBadgeColors = {
  '5K': { bg: '#3B82F6', text: '#fff' },
  '10K': { bg: '#10B981', text: '#fff' },
  '10 Miles': { bg: '#14B8A6', text: '#fff' },
  'Half Marathon': { bg: '#8B5CF6', text: '#fff' },
  Marathon: { bg: '#FFD700', text: '#000' },
  Ultra: { bg: '#EF4444', text: '#fff' },
  Other: { bg: '#6B7280', text: '#fff' },
}

function MedalIconLargeSVG({ color }) {
  return (
    <svg
      width="140"
      height="170"
      viewBox="0 0 80 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <polygon points="40,0 20,0 32,32" fill={color} opacity="0.9" />
      <polygon points="40,0 60,0 48,32" fill={color} opacity="0.7" />
      <circle cx="40" cy="62" r="32" fill={color} />
      <circle cx="40" cy="62" r="26" fill="none" stroke="rgba(0,0,0,0.2)" strokeWidth="3" />
      <circle cx="40" cy="62" r="32" fill="url(#shineLarge)" />
      <text
        x="40"
        y="69"
        textAnchor="middle"
        fontFamily="DM Sans, sans-serif"
        fontWeight="700"
        fontSize="22"
        fill="rgba(0,0,0,0.35)"
      >
        M
      </text>
      <defs>
        <radialGradient id="shineLarge" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.25)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
      </defs>
    </svg>
  )
}

function formatDate(dateStr) {
  if (!dateStr) return '—'
  try {
    const d = new Date(dateStr + 'T00:00:00')
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  } catch {
    return dateStr
  }
}

function DetailRow({ label, value }) {
  if (!value && value !== 0) return null
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.35)',
        }}
      >
        {label}
      </span>
      <span style={{ fontSize: 15, color: '#fff', fontWeight: 500 }}>{value}</span>
    </div>
  )
}

export default function MedalDetail({ medal, onClose, onEdit, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const badge = distanceBadgeColors[medal.distance] || distanceBadgeColors['Other']

  // Escape key to close
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  function handleBackdropClick(e) {
    if (e.target === e.currentTarget) onClose()
  }

  function handleDelete() {
    if (confirmDelete) {
      onDelete(medal.id)
    } else {
      setConfirmDelete(true)
    }
  }

  return (
    <div
      onClick={handleBackdropClick}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        background: 'rgba(0,0,0,0.8)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        overflowY: 'auto',
      }}
    >
      <div
        style={{
          background: '#1A1A1A',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 20,
          width: '100%',
          maxWidth: 640,
          maxHeight: '90vh',
          overflowY: 'auto',
          position: 'relative',
          boxShadow: '0 24px 64px rgba(0,0,0,0.7)',
        }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            zIndex: 10,
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '50%',
            width: 36,
            height: 36,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: '#fff',
            fontSize: 18,
            fontFamily: 'DM Sans, sans-serif',
            lineHeight: 1,
          }}
          aria-label="Close"
        >
          ×
        </button>

        {/* Photo or medal icon */}
        <div
          style={{
            background: 'rgba(255,255,255,0.04)',
            borderRadius: '20px 20px 0 0',
            height: 260,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          {medal.photo_url ? (
            <img
              src={medal.photo_url}
              alt={medal.race_name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <MedalIconLargeSVG color={medal.color || '#FFD700'} />
          )}
        </div>

        {/* Content */}
        <div style={{ padding: '24px 28px 28px' }}>
          {/* Race name */}
          <h2
            style={{
              fontFamily: 'Playfair Display, serif',
              fontWeight: 700,
              fontSize: 26,
              color: '#fff',
              marginBottom: 12,
              lineHeight: 1.3,
            }}
          >
            {medal.race_name}
          </h2>

          {/* Distance badge */}
          <div style={{ marginBottom: 24 }}>
            <span
              style={{
                display: 'inline-block',
                background: badge.bg,
                color: badge.text,
                fontSize: 12,
                fontWeight: 700,
                padding: '4px 12px',
                borderRadius: 20,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              {medal.distance || 'Other'}
            </span>
            {medal.strava_activity_id && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  marginLeft: 8,
                  background: '#FC4C02',
                  color: '#fff',
                  fontSize: 11,
                  fontWeight: 600,
                  padding: '4px 10px',
                  borderRadius: 20,
                  letterSpacing: '0.03em',
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: '#fff',
                    display: 'inline-block',
                  }}
                />
                Strava
              </span>
            )}
          </div>

          {/* Detail grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '18px 28px',
              marginBottom: 24,
            }}
          >
            <DetailRow label="Date" value={formatDate(medal.race_date)} />
            <DetailRow label="Location" value={medal.location} />
            <DetailRow label="Finish Time" value={medal.finish_time} />
            <DetailRow label="Pace" value={medal.pace} />
            <DetailRow
              label="Elevation Gain"
              value={medal.elevation_gain_m != null && medal.elevation_gain_m !== '' ? `${medal.elevation_gain_m} m` : null}
            />
            <DetailRow label="Position" value={medal.position} />
            <DetailRow label="Category" value={medal.category} />
          </div>

          {/* Notes */}
          {medal.notes && (
            <div
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: 10,
                padding: '14px 16px',
                marginBottom: 24,
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'rgba(255,255,255,0.35)',
                  marginBottom: 8,
                }}
              >
                Notes
              </div>
              <p
                style={{
                  fontSize: 14,
                  color: 'rgba(255,255,255,0.7)',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-wrap',
                  margin: 0,
                }}
              >
                {medal.notes}
              </p>
            </div>
          )}

          {/* Strava link */}
          {medal.strava_activity_url && (
            <div style={{ marginBottom: 24 }}>
              <a
                href={medal.strava_activity_url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  background: '#FC4C02',
                  color: '#fff',
                  borderRadius: 10,
                  padding: '10px 20px',
                  fontSize: 14,
                  fontWeight: 600,
                  textDecoration: 'none',
                  fontFamily: 'DM Sans, sans-serif',
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
                View on Strava
              </a>
            </div>
          )}

          {/* Footer actions */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 10,
              paddingTop: 16,
              borderTop: '1px solid rgba(255,255,255,0.06)',
            }}
          >
            <button
              onClick={() => {
                setConfirmDelete(false)
                onEdit(medal)
              }}
              style={{
                background: 'transparent',
                border: '1px solid #FFD700',
                color: '#FFD700',
                borderRadius: 10,
                padding: '9px 22px',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'DM Sans, sans-serif',
                transition: 'background 0.15s',
              }}
            >
              Edit
            </button>
            <button
              onClick={handleDelete}
              style={{
                background: confirmDelete ? '#EF4444' : 'transparent',
                border: '1px solid #EF4444',
                color: confirmDelete ? '#fff' : '#EF4444',
                borderRadius: 10,
                padding: '9px 22px',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'DM Sans, sans-serif',
                transition: 'all 0.15s',
              }}
            >
              {confirmDelete ? 'Confirm Delete' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
