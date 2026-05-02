import React from 'react'

const tileStyle = {
  background: 'rgba(255,255,255,0.025)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 12,
  padding: '20px 24px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 6,
  flex: '1 1 140px',
  minWidth: 130,
}

const numberStyle = {
  fontFamily: 'DM Sans, sans-serif',
  fontWeight: 700,
  fontSize: 36,
  color: '#FFD700',
  lineHeight: 1,
}

const labelStyle = {
  fontFamily: 'DM Sans, sans-serif',
  fontWeight: 500,
  fontSize: 13,
  color: 'rgba(255,255,255,0.5)',
  textAlign: 'center',
  letterSpacing: '0.02em',
}

export default function StatsBar({ medals }) {
  const total = medals.length
  const halfMarathons = medals.filter((m) => m.distance === 'Half Marathon').length
  const marathons = medals.filter((m) => m.distance === 'Marathon').length
  const stravaLinked = medals.filter((m) => m.strava_activity_id && m.strava_activity_id.trim() !== '').length

  const stats = [
    { value: total, label: 'Total Medals' },
    { value: halfMarathons, label: 'Half Marathons' },
    { value: marathons, label: 'Marathons' },
    { value: stravaLinked, label: 'Strava Linked' },
  ]

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 12,
        padding: '16px 24px',
        maxWidth: 1200,
        margin: '0 auto',
      }}
    >
      {stats.map((stat) => (
        <div key={stat.label} style={tileStyle}>
          <span style={numberStyle}>{stat.value}</span>
          <span style={labelStyle}>{stat.label}</span>
        </div>
      ))}
    </div>
  )
}
