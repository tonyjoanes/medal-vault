import React, { useState } from 'react'

const distanceBadgeColors = {
  '5K': { bg: '#3B82F6', text: '#fff' },
  '10K': { bg: '#10B981', text: '#fff' },
  '10 Miles': { bg: '#14B8A6', text: '#fff' },
  'Half Marathon': { bg: '#8B5CF6', text: '#fff' },
  Marathon: { bg: '#FFD700', text: '#000' },
  Ultra: { bg: '#EF4444', text: '#fff' },
  Other: { bg: '#6B7280', text: '#fff' },
}

function MedalIconSVG({ color }) {
  return (
    <svg
      width="80"
      height="100"
      viewBox="0 0 80 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Ribbon left */}
      <polygon points="40,0 20,0 32,32" fill={color} opacity="0.9" />
      {/* Ribbon right */}
      <polygon points="40,0 60,0 48,32" fill={color} opacity="0.7" />
      {/* Medal circle */}
      <circle cx="40" cy="62" r="32" fill={color} />
      {/* Inner ring */}
      <circle cx="40" cy="62" r="26" fill="none" stroke="rgba(0,0,0,0.2)" strokeWidth="3" />
      {/* Shine overlay */}
      <circle cx="40" cy="62" r="32" fill="url(#shine)" />
      {/* M text */}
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
        <radialGradient id="shine" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.25)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
      </defs>
    </svg>
  )
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  try {
    const d = new Date(dateStr + 'T00:00:00')
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  } catch {
    return dateStr
  }
}

export default function MedalCard({ medal, onClick }) {
  const [hovered, setHovered] = useState(false)
  const badge = distanceBadgeColors[medal.distance] || distanceBadgeColors['Other']

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: 'rgba(255,255,255,0.025)',
        border: hovered
          ? '1px solid rgba(255,215,0,0.3)'
          : '1px solid rgba(255,255,255,0.08)',
        borderRadius: 16,
        overflow: 'hidden',
        cursor: 'pointer',
        transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
        transition: 'transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease',
        boxShadow: hovered ? '0 8px 24px rgba(0,0,0,0.4)' : '0 2px 8px rgba(0,0,0,0.2)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top section — photo or medal icon */}
      <div
        style={{
          height: 140,
          background: 'rgba(255,255,255,0.04)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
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
          <MedalIconSVG color={medal.color || '#FFD700'} />
        )}
        {/* Strava badge */}
        {medal.strava_activity_id && medal.strava_activity_id.trim() !== '' && (
          <div
            style={{
              position: 'absolute',
              top: 8,
              right: 8,
              background: '#FC4C02',
              borderRadius: 6,
              padding: '2px 7px',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 10,
              fontWeight: 600,
              color: '#fff',
              letterSpacing: '0.02em',
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff', display: 'inline-block' }} />
            Strava
          </div>
        )}
      </div>

      {/* Bottom section — info */}
      <div style={{ padding: '12px 14px 14px', display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
        {/* Race name */}
        <div
          style={{
            fontFamily: 'DM Sans, sans-serif',
            fontWeight: 600,
            fontSize: 13,
            color: '#fff',
            lineHeight: 1.35,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {medal.race_name}
        </div>

        {/* Distance badge */}
        <div>
          <span
            style={{
              display: 'inline-block',
              background: badge.bg,
              color: badge.text,
              fontSize: 10,
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: 20,
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
            }}
          >
            {medal.distance || 'Other'}
          </span>
        </div>

        {/* Date */}
        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 400 }}>
          {formatDate(medal.race_date)}
        </div>

        {/* Finish time */}
        {medal.finish_time && (
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', fontWeight: 500 }}>
            {medal.finish_time}
          </div>
        )}
      </div>
    </div>
  )
}
