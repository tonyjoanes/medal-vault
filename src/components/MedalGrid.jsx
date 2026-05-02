import React, { useState } from 'react'
import MedalCard from './MedalCard.jsx'

function MedalEmptySVG() {
  return (
    <svg width="80" height="100" viewBox="0 0 80 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="40,0 20,0 32,32" fill="rgba(255,255,255,0.15)" />
      <polygon points="40,0 60,0 48,32" fill="rgba(255,255,255,0.1)" />
      <circle cx="40" cy="62" r="32" fill="rgba(255,255,255,0.1)" />
      <circle cx="40" cy="62" r="26" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="3" />
      <text x="40" y="69" textAnchor="middle" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="22" fill="rgba(255,255,255,0.2)">M</text>
    </svg>
  )
}

export default function MedalGrid({ medals, loading, onCardClick, onAddClick }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')

  const categories = ['All', ...Array.from(new Set(medals.map((m) => m.category).filter(Boolean)))]

  const filtered = medals
    .filter((m) => {
      if (!searchQuery.trim()) return true
      const q = searchQuery.toLowerCase()
      return (
        (m.race_name || '').toLowerCase().includes(q) ||
        (m.location || '').toLowerCase().includes(q)
      )
    })
    .filter((m) => {
      if (activeCategory === 'All') return true
      return m.category === activeCategory
    })

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 48px' }}>
      {/* Top bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          alignItems: 'center',
          marginBottom: 20,
          paddingTop: 8,
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 180 }}>
          <svg
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', opacity: 0.4 }}
            width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search races or locations..."
            style={{
              width: '100%',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 10,
              padding: '9px 12px 9px 36px',
              color: '#fff',
              fontFamily: 'DM Sans, sans-serif',
              fontSize: 14,
              outline: 'none',
              transition: 'border-color 0.15s',
            }}
            onFocus={(e) => { e.target.style.borderColor = '#FFD700' }}
            onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)' }}
          />
        </div>

        {/* Category pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                background: activeCategory === cat ? '#FFD700' : 'rgba(255,255,255,0.06)',
                border: activeCategory === cat ? '1px solid #FFD700' : '1px solid rgba(255,255,255,0.1)',
                color: activeCategory === cat ? '#000' : 'rgba(255,255,255,0.7)',
                borderRadius: 20,
                padding: '6px 14px',
                fontSize: 13,
                fontWeight: activeCategory === cat ? 600 : 500,
                cursor: 'pointer',
                fontFamily: 'DM Sans, sans-serif',
                transition: 'all 0.15s',
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 16 }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              style={{
                height: 220,
                background: 'rgba(255,255,255,0.04)',
                borderRadius: 16,
                border: '1px solid rgba(255,255,255,0.06)',
                animation: 'skeletonPulse 1.4s ease-in-out infinite',
              }}
            />
          ))}
          <style>{`@keyframes skeletonPulse { 0%,100%{opacity:.4} 50%{opacity:.7} }`}</style>
        </div>
      )}

      {/* Empty states */}
      {!loading && medals.length === 0 ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 20,
            padding: '80px 24px',
            textAlign: 'center',
          }}
        >
          <MedalEmptySVG />
          <div>
            <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 24, fontWeight: 700, color: '#fff', marginBottom: 8 }}>
              Your vault is empty
            </div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.4)', marginBottom: 24 }}>
              Start cataloguing your race medals and achievements.
            </div>
            <button
              onClick={onAddClick}
              style={{
                background: '#FFD700',
                color: '#000',
                border: 'none',
                borderRadius: 10,
                padding: '12px 28px',
                fontSize: 15,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'DM Sans, sans-serif',
              }}
            >
              Add your first medal
            </button>
          </div>
        </div>
      ) : !loading && filtered.length === 0 ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '60px 24px',
            color: 'rgba(255,255,255,0.4)',
            fontSize: 15,
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
          No medals match your search.
        </div>
      ) : !loading ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
            gap: 16,
          }}
        >
          {filtered.map((medal) => (
            <MedalCard key={medal.id} medal={medal} onClick={() => onCardClick(medal)} />
          ))}
        </div>
      ) : null}
    </div>
  )
}
