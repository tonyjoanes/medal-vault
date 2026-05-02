import { supabase } from './supabase.js'

const BUCKET = 'race-photos'

export async function uploadPhoto(base64DataUrl, medalId) {
  const res = await fetch(base64DataUrl)
  const blob = await res.blob()
  const ext = blob.type.split('/')[1] || 'jpg'
  const path = `${medalId}.${ext}`

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, blob, { upsert: true, contentType: blob.type })

  if (error) throw new Error(error.message)

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return data.publicUrl
}

export async function deletePhoto(photoUrl) {
  if (!photoUrl) return
  try {
    const url = new URL(photoUrl)
    const parts = url.pathname.split(`/${BUCKET}/`)
    if (parts.length < 2) return
    await supabase.storage.from(BUCKET).remove([parts[1]])
  } catch {
    // ignore — photo cleanup is best-effort
  }
}
