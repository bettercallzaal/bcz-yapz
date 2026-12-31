/**
 * Sends the guest form on /guest to Formspree, which keeps every signup and emails it on
 * (Zaal, 31 Dec 2026). Before this the button only opened an email on the guest's phone,
 * so a guest who did not press send there was lost.
 */
/** What a guest agrees to, sent word for word with the signup so it is in writing (Zaal, 31 Dec 2026). */
export const GUEST_CONSENT =
  "I agree to be recorded, and for BCZ YapZ to publish and share the episode, clips, pictures and transcript. I can ask for them to be taken down later."

export interface GuestSignup {
  name: string
  work: string
  email: string
  /** Hidden from people. Formspree drops a signup that has it filled in. */
  trap: string
}

export async function sendGuestSignup(
  formId: string,
  signup: GuestSignup,
  send: typeof fetch = fetch
): Promise<boolean> {
  try {
    const res = await send(`https://formspree.io/f/${formId}`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: signup.name,
        what_they_do: signup.work,
        email: signup.email,
        consent: `Yes. "${GUEST_CONSENT}"`,
        _subject: `BCZ YapZ guest: ${signup.name}`,
        _gotcha: signup.trap,
      }),
    })
    return res.ok
  } catch {
    return false
  }
}
