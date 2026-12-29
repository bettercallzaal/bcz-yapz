/**
 * A guest's own page is sealed: this repo is public and the guest is not
 * booked yet, so the file in content/guest-pages holds only scrambled text.
 * The key is in the part of the link after #, which browsers never send to a server.
 */
import { z } from 'zod'

export const GuestPageSchema = z.object({
  name: z.string().min(1).max(60),
  /** One plain line on who they are. */
  intro: z.string().min(1).max(200),
  /** What they could talk about with Zaal. */
  topics: z.array(z.string().min(1).max(120)).max(5),
})
export type GuestPageData = z.infer<typeof GuestPageSchema>

export const GUEST_PAGE_ID = /^[a-z0-9]{10}$/

const toBytes = (s: string) =>
  Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
const toText = (b: Uint8Array) =>
  btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

/** Every sealed page is padded to the same size, so the length says nothing either. */
const SIZE = 2048

/** Pass the old key when changing a page, so a link that was already sent keeps working. */
export async function sealGuestPage(
  data: GuestPageData,
  oldKey?: string
): Promise<{ sealed: string; key: string }> {
  const raw = new TextEncoder().encode(JSON.stringify(GuestPageSchema.parse(data)))
  if (raw.length > SIZE) throw new Error('Guest page is too long')
  const padded = new Uint8Array(SIZE).fill(32)
  padded.set(raw)
  const key = oldKey ? toBytes(oldKey) : crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const k = await crypto.subtle.importKey('raw', key, 'AES-GCM', false, ['encrypt'])
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, padded))
  const all = new Uint8Array(iv.length + body.length)
  all.set(iv)
  all.set(body, iv.length)
  return { sealed: toText(all), key: toText(key) }
}

/** Null when the key is missing, wrong or cut short. */
export async function openGuestPage(sealed: string, key: string): Promise<GuestPageData | null> {
  try {
    const all = toBytes(sealed)
    const k = await crypto.subtle.importKey('raw', toBytes(key), 'AES-GCM', false, ['decrypt'])
    const raw = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12) }, k, all.slice(12))
    return GuestPageSchema.parse(JSON.parse(new TextDecoder().decode(raw)))
  } catch {
    return null
  }
}
