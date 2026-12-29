import { describe, expect, it } from 'vitest'
import { openGuestPage, sealGuestPage } from '../guest-seal'

const data = { name: 'Test Person', intro: 'Sings in a choir.', topics: ['First show', 'What is next'] }

describe('guest page seal', () => {
  it('opens with its own key and gives back the same words', async () => {
    const { sealed, key } = await sealGuestPage(data)
    expect(await openGuestPage(sealed, key)).toEqual(data)
  })
  it('stays shut with a wrong, cut or missing key', async () => {
    const { sealed, key } = await sealGuestPage(data)
    const other = await sealGuestPage(data)
    for (const bad of [other.key, key.slice(0, -4), '', '%%%']) expect(await openGuestPage(sealed, bad)).toBeNull()
  })
  it('keeps a sent link working after the words change', async () => {
    const { key } = await sealGuestPage(data)
    const changed = { ...data, intro: 'Sings opera.' }
    const again = await sealGuestPage(changed, key)
    expect(again.key).toBe(key)
    expect(await openGuestPage(again.sealed, key)).toEqual(changed)
  })
  it('shows nothing about the guest, not even by length', async () => {
    const a = await sealGuestPage(data)
    const b = await sealGuestPage({ ...data, name: 'Somebody With A Much Longer Name' })
    expect(a.sealed).not.toContain('Test')
    expect(a.sealed.length).toBe(b.sealed.length)
  })
})
