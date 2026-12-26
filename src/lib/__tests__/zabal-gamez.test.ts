import { describe, expect, it } from 'vitest'
import { newestFirst } from '../archive'
import { ZABAL_RECORDINGS } from '../zabal-gamez'

describe('ZABAL Gamez recordings', () => {
  it('each has a title and its own YouTube video', () => {
    expect(ZABAL_RECORDINGS.length).toBeGreaterThan(0)
    for (const r of ZABAL_RECORDINGS) {
      if (r.guest !== undefined) expect(r.guest.trim()).not.toBe('')
      expect(r.title.trim()).not.toBe('')
      expect(r.url).toMatch(/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/)
    }
    expect(new Set(ZABAL_RECORDINGS.map((r) => r.url)).size).toBe(ZABAL_RECORDINGS.length)
  })

  it('is newest first', () => {
    for (const r of ZABAL_RECORDINGS) expect(r.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(newestFirst(ZABAL_RECORDINGS)).toEqual([...ZABAL_RECORDINGS])
  })
})
