import { describe, expect, it } from 'vitest'
import { guestLinks } from '../guest-links'

describe('guestLinks', () => {
  it('turns handles into profile links', () => {
    expect(guestLinks(['farcaster: @snax.eth', 'x: @snack_man', 'twitch: yonidubz'])).toEqual([
      { label: 'Farcaster @snax.eth', url: 'https://farcaster.xyz/snax.eth' },
      { label: 'X @snack_man', url: 'https://x.com/snack_man' },
      { label: 'Twitch @yonidubz', url: 'https://twitch.tv/yonidubz' },
    ])
  })

  it('accepts full addresses and bare domains', () => {
    expect(guestLinks(['x: https://x.com/nikoline_nik', 'web: poidh.xyz', 'https://eat.ong'])).toEqual([
      { label: 'X', url: 'https://x.com/nikoline_nik' },
      { label: 'poidh.xyz', url: 'https://poidh.xyz/' },
      { label: 'eat.ong', url: 'https://eat.ong/' },
    ])
  })

  it('tells two pages on one site apart and only names a platform the address is on', () => {
    expect(guestLinks(['web: eat.ong/challenge', 'https://x.com/jubjubapp', 'x: https://example.com/a'])).toEqual([
      { label: 'eat.ong/challenge', url: 'https://eat.ong/challenge' },
      { label: 'x.com/jubjubapp', url: 'https://x.com/jubjubapp' },
      { label: 'example.com/a', url: 'https://example.com/a' },
    ])
  })

  it('leaves out plain names, topics, other schemes and direct-message links', () => {
    expect(
      guestLinks(['instagram: Erik P. Smit', 'web3-gaming', 'web: javascript:alert(1)', 'telegram: https://t.me/a']),
    ).toEqual([])
  })

  it('lists the same address once', () => {
    expect(guestLinks(['x: @a', 'x: @a'])).toHaveLength(1)
  })
})
