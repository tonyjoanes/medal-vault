/**
 * Derive a distance label string from metres.
 * @param {number} metres
 * @returns {string}
 */
export function deriveDistance(metres) {
  if (metres < 6000) return '5K'
  if (metres < 11000) return '10K'
  if (metres < 17000) return '10 Miles'
  if (metres < 22500) return 'Half Marathon'
  if (metres < 45000) return 'Marathon'
  return 'Ultra'
}

/**
 * Format moving time in seconds to 'H:MM:SS' or 'MM:SS'.
 * @param {number} seconds
 * @returns {string}
 */
export function formatMovingTime(seconds) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  const mm = String(m).padStart(2, '0')
  const ss = String(s).padStart(2, '0')
  if (h > 0) {
    return `${h}:${mm}:${ss}`
  }
  return `${mm}:${ss}`
}

/**
 * Format distance in metres to a km string (e.g. '21.1 km').
 * @param {number} metres
 * @returns {string}
 */
export function formatDistanceKm(metres) {
  const km = metres / 1000
  return `${km.toFixed(1)} km`
}

/**
 * Build the Strava OAuth authorization URL.
 * @param {string} clientId
 * @returns {string}
 */
export function buildStravaAuthUrl(clientId) {
  const redirectUri = `${window.location.origin}/strava-callback`
  return `https://www.strava.com/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=activity:read_all`
}
