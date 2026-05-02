import React, { useState, useRef, useEffect } from 'react'

const DISTANCES = ['5K', '10K', '10 Miles', 'Half Marathon', 'Marathon', 'Ultra', 'Other']
const CATEGORIES = ['Road', 'Trail', 'Cross Country', 'Track', 'Obstacle', 'Other']
const MEDAL_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32', '#E5E4E2', '#B76E79', '#B87333', '#8B5CF6', '#3B82F6', '#10B981']

const distanceBadgeColors = {
  '5K': { bg: '#3B82F6', text: '#fff' },
  '10K': { bg: '#10B981', text: '#fff' },
  '10 Miles': { bg: '#14B8A6', text: '#fff' },
  'Half Marathon': { bg: '#8B5CF6', text: '#fff' },
  Marathon: { bg: '#FFD700', text: '#000' },
  Ultra: { bg: '#EF4444', text: '#fff' },
  Other: { bg: '#6B7280', text: '#fff' },
}

function MedalPreviewSVG({ color, size = 64 }) {
  return (
    <svg width={size} height={Math.round(size * 1.25)} viewBox="0 0 80 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="40,0 20,0 32,32" fill={color} opacity="0.9" />
      <polygon points="40,0 60,0 48,32" fill={color} opacity="0.7" />
      <circle cx="40" cy="62" r="32" fill={color} />
      <circle cx="40" cy="62" r="26" fill="none" stroke="rgba(0,0,0,0.2)" strokeWidth="3" />
      <circle cx="40" cy="62" r="32" fill="url(#formShine)" />
      <text x="40" y="69" textAnchor="middle" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="22" fill="rgba(0,0,0,0.35)">M</text>
      <defs>
        <radialGradient id="formShine" cx="35%" cy="35%" r="65%">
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
  } catch { return dateStr }
}

function inputStyle(focused) {
  return {
    width: '100%',
    background: 'rgba(255,255,255,0.05)',
    border: `1px solid ${focused ? '#FFD700' : 'rgba(255,255,255,0.1)'}`,
    borderRadius: 8,
    padding: '9px 12px',
    color: '#fff',
    fontFamily: 'DM Sans, sans-serif',
    fontSize: 14,
    outline: 'none',
    transition: 'border-color 0.15s',
  }
}

function FormField({ label, required, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
        {label}{required && <span style={{ color: '#FFD700', marginLeft: 3 }}>*</span>}
      </label>
      {children}
    </div>
  )
}

function FocusInput({ style: extraStyle, ...props }) {
  const [focused, setFocused] = useState(false)
  return (
    <input
      {...props}
      style={{ ...inputStyle(focused), ...extraStyle }}
      onFocus={(e) => { setFocused(true); props.onFocus && props.onFocus(e) }}
      onBlur={(e) => { setFocused(false); props.onBlur && props.onBlur(e) }}
    />
  )
}

function FocusSelect({ style: extraStyle, children, ...props }) {
  const [focused, setFocused] = useState(false)
  return (
    <select
      {...props}
      style={{ ...inputStyle(focused), cursor: 'pointer', ...extraStyle }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      {children}
    </select>
  )
}

function FocusTextarea({ style: extraStyle, ...props }) {
  const [focused, setFocused] = useState(false)
  return (
    <textarea
      {...props}
      style={{ ...inputStyle(focused), resize: 'vertical', minHeight: 80, ...extraStyle }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    />
  )
}

export default function MedalForm({ editingMedal, prefilledData, onSave, onClose }) {
  const source = editingMedal || prefilledData || {}
  const [form, setForm] = useState({
    race_name: source.race_name || '',
    distance: source.distance || '',
    category: source.category || 'Road',
    race_date: source.race_date || '',
    location: source.location || '',
    finish_time: source.finish_time || '',
    pace: source.pace || '',
    elevation_gain_m: source.elevation_gain_m != null ? source.elevation_gain_m : '',
    position: source.position || '',
    notes: source.notes || '',
    color: source.color || '#FFD700',
    photo_url: source.photo_url || '',
    strava_activity_id: source.strava_activity_id || '',
    strava_activity_url: source.strava_activity_url || '',
  })

  const fileInputRef = useRef(null)
  const [saving, setSaving] = useState(false)
  const isValid = form.race_name.trim() !== '' && form.race_date.trim() !== ''

  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function handleBackdropClick(e) {
    if (e.target === e.currentTarget) onClose()
  }

  function set(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  function handlePhotoChange(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setForm((prev) => ({ ...prev, photo_url: ev.target.result }))
    reader.readAsDataURL(file)
  }

  async function handleSave() {
    if (!isValid || saving) return
    setSaving(true)
    const medal = {
      ...form,
      elevation_gain_m: form.elevation_gain_m !== '' ? Number(form.elevation_gain_m) : null,
      id: editingMedal ? editingMedal.id : crypto.randomUUID(),
      created_at: editingMedal ? editingMedal.created_at : new Date().toISOString(),
    }
    try {
      await onSave(medal)
    } catch {
      // error displayed by App via toast
    } finally {
      setSaving(false)
    }
  }

  const badge = distanceBadgeColors[form.distance] || distanceBadgeColors['Other']

  return (
    <div
      onClick={handleBackdropClick}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 300,
        background: 'rgba(0,0,0,0.85)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '20px 16px',
        overflowY: 'auto',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        style={{
          background: '#1A1A1A',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 20,
          width: '100%',
          maxWidth: 900,
          boxShadow: '0 24px 80px rgba(0,0,0,0.7)',
          marginTop: 20,
          marginBottom: 20,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px 28px',
            borderBottom: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 22, fontWeight: 700, color: '#fff' }}>
            {editingMedal ? 'Edit Medal' : 'Add Medal'}
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: 'none',
              borderRadius: '50%',
              width: 34,
              height: 34,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#fff',
              fontSize: 18,
              fontFamily: 'DM Sans, sans-serif',
            }}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Strava import badge */}
        {form.strava_activity_id && (
          <div style={{ padding: '10px 28px 0' }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: 'rgba(252,76,2,0.12)', border: '1px solid rgba(252,76,2,0.3)',
              color: '#FC4C02', borderRadius: 8, padding: '5px 12px', fontSize: 12, fontWeight: 600,
            }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="#FC4C02">
                <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
              </svg>
              Imported from Strava
            </span>
          </div>
        )}

        {/* Body: two columns */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 280px',
            gap: 0,
          }}
        >
          {/* Left: Form */}
          <div style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Row 1 */}
            <FormField label="Race Name" required>
              <FocusInput
                type="text"
                value={form.race_name}
                onChange={set('race_name')}
                placeholder="e.g. London Marathon 2024"
              />
            </FormField>

            {/* Row 2: Distance + Category */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <FormField label="Distance">
                <FocusSelect value={form.distance} onChange={set('distance')}>
                  <option value="">Select distance</option>
                  {DISTANCES.map((d) => <option key={d} value={d}>{d}</option>)}
                </FocusSelect>
              </FormField>
              <FormField label="Category">
                <FocusSelect value={form.category} onChange={set('category')}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </FocusSelect>
              </FormField>
            </div>

            {/* Row 3: Date + Location */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <FormField label="Date" required>
                <FocusInput type="date" value={form.race_date} onChange={set('race_date')} />
              </FormField>
              <FormField label="Location">
                <FocusInput type="text" value={form.location} onChange={set('location')} placeholder="e.g. London, UK" />
              </FormField>
            </div>

            {/* Row 4: Time + Pace */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <FormField label="Finish Time">
                <FocusInput type="text" value={form.finish_time} onChange={set('finish_time')} placeholder="1:28:30" />
              </FormField>
              <FormField label="Pace">
                <FocusInput type="text" value={form.pace} onChange={set('pace')} placeholder="8:47 /mi" />
              </FormField>
            </div>

            {/* Row 5: Elevation + Position */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <FormField label="Elevation Gain (m)">
                <FocusInput type="number" value={form.elevation_gain_m} onChange={set('elevation_gain_m')} placeholder="0" min="0" />
              </FormField>
              <FormField label="Position">
                <FocusInput type="text" value={form.position} onChange={set('position')} placeholder="142nd or V40 3rd" />
              </FormField>
            </div>

            {/* Notes */}
            <FormField label="Notes">
              <FocusTextarea
                value={form.notes}
                onChange={set('notes')}
                placeholder="How did it feel? Any highlights..."
                rows={3}
              />
            </FormField>

            {/* Photo upload */}
            <FormField label="Race Photo">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  style={{ display: 'none' }}
                />
                {form.photo_url ? (
                  <div style={{ position: 'relative', display: 'inline-block' }}>
                    <img
                      src={form.photo_url}
                      alt="Preview"
                      style={{ width: '100%', maxHeight: 140, objectFit: 'cover', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)' }}
                    />
                    <button
                      onClick={() => setForm((prev) => ({ ...prev, photo_url: '' }))}
                      style={{
                        position: 'absolute', top: 6, right: 6,
                        background: 'rgba(0,0,0,0.7)', border: 'none', borderRadius: '50%',
                        width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', color: '#fff', fontSize: 14,
                      }}
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => fileInputRef.current && fileInputRef.current.click()}
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px dashed rgba(255,255,255,0.2)',
                      borderRadius: 8,
                      padding: '14px',
                      color: 'rgba(255,255,255,0.5)',
                      fontSize: 13,
                      fontWeight: 500,
                      cursor: 'pointer',
                      fontFamily: 'DM Sans, sans-serif',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      transition: 'border-color 0.15s, color 0.15s',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#FFD700'; e.currentTarget.style.color = '#FFD700' }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)' }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
                      <polyline points="21 15 16 10 5 21"/>
                    </svg>
                    Upload Photo
                  </button>
                )}
              </div>
            </FormField>

            {/* Medal colour picker */}
            <FormField label="Medal Colour">
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {MEDAL_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setForm((prev) => ({ ...prev, color: c }))}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      background: c,
                      border: form.color === c ? '2px solid #FFD700' : '2px solid transparent',
                      boxShadow: form.color === c ? '0 0 0 2px rgba(255,215,0,0.5)' : 'none',
                      cursor: 'pointer',
                      outline: 'none',
                      transition: 'box-shadow 0.15s',
                      padding: 0,
                    }}
                    aria-label={`Medal colour ${c}`}
                  />
                ))}
              </div>
            </FormField>
          </div>

          {/* Right: Preview */}
          <div
            style={{
              borderLeft: '1px solid rgba(255,255,255,0.07)',
              padding: '24px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              position: 'sticky',
              top: 20,
              alignSelf: 'start',
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Preview
            </div>
            {/* Card preview */}
            <div
              style={{
                background: 'rgba(255,255,255,0.025)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 16,
                overflow: 'hidden',
              }}
            >
              {/* Photo / icon area */}
              <div
                style={{
                  height: 130,
                  background: 'rgba(255,255,255,0.04)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                {form.photo_url ? (
                  <img src={form.photo_url} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <MedalPreviewSVG color={form.color || '#FFD700'} size={64} />
                )}
              </div>
              {/* Info */}
              <div style={{ padding: '12px 14px 14px' }}>
                <div style={{ fontWeight: 600, fontSize: 13, color: '#fff', marginBottom: 6, lineHeight: 1.3, minHeight: 18 }}>
                  {form.race_name || <span style={{ color: 'rgba(255,255,255,0.2)' }}>Race name</span>}
                </div>
                {form.distance && (
                  <span style={{ display: 'inline-block', background: badge.bg, color: badge.text, fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                    {form.distance}
                  </span>
                )}
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>
                  {formatDate(form.race_date) || <span style={{ color: 'rgba(255,255,255,0.2)' }}>Date</span>}
                </div>
                {form.finish_time && (
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 4, fontWeight: 500 }}>
                    {form.finish_time}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '16px 28px',
            borderTop: '1px solid rgba(255,255,255,0.07)',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 10,
          }}
        >
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.15)',
              color: 'rgba(255,255,255,0.6)',
              borderRadius: 10,
              padding: '10px 22px',
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: 'DM Sans, sans-serif',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!isValid || saving}
            style={{
              background: isValid && !saving ? '#FFD700' : 'rgba(255,215,0,0.3)',
              border: 'none',
              color: isValid && !saving ? '#000' : 'rgba(0,0,0,0.4)',
              borderRadius: 10,
              padding: '10px 28px',
              fontSize: 14,
              fontWeight: 700,
              cursor: isValid && !saving ? 'pointer' : 'not-allowed',
              fontFamily: 'DM Sans, sans-serif',
              transition: 'all 0.15s',
              minWidth: 120,
            }}
          >
            {saving ? 'Saving…' : editingMedal ? 'Save Changes' : 'Add Medal'}
          </button>
        </div>
      </div>
    </div>
  )
}
