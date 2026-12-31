import { describe, expect, it, vi } from 'vitest'
import { GUEST_CONSENT, sendGuestSignup } from '../guest-form'

const signup = { name: 'Jo', work: 'Runs a show', email: 'jo@example.com', trap: '' }

describe('guest form', () => {
  it('sends what the guest typed, with their name in the subject', async () => {
    const send = vi.fn(async () => new Response('{"ok":true}', { status: 200 }))
    expect(await sendGuestSignup('abc123', signup, send as unknown as typeof fetch)).toBe(true)
    const [url, init] = send.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://formspree.io/f/abc123')
    expect(JSON.parse(String(init.body))).toMatchObject({
      name: 'Jo',
      what_they_do: 'Runs a show',
      email: 'jo@example.com',
      _subject: 'BCZ YapZ guest: Jo',
      consent: `Yes. "${GUEST_CONSENT}"`,
    })
  })

  it('never says it was sent when it was not', async () => {
    const refused = async () => new Response('{}', { status: 422 })
    const offline = async () => {
      throw new TypeError('offline')
    }
    expect(await sendGuestSignup('abc123', signup, refused as unknown as typeof fetch)).toBe(false)
    expect(await sendGuestSignup('abc123', signup, offline as unknown as typeof fetch)).toBe(false)
  })
})
