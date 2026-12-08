import { describe, it, expect, vi } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { getAllEpisodes } from '../episodes'

vi.mock('node:fs', async () => {
  const actual = await vi.importActual<typeof import('node:fs')>('node:fs')
  return { ...actual }
})

describe('getAllEpisodes', () => {
  it('returns episodes sorted by published date descending', async () => {
    const episodes = await getAllEpisodes()
    expect(Array.isArray(episodes)).toBe(true)
    expect(episodes.length).toBeGreaterThan(0)
    for (let i = 0; i + 1 < episodes.length; i++) {
      const a = episodes[i].displayDate
      const b = episodes[i + 1].displayDate
      if (a && b) {
        expect(a >= b).toBe(true)
      }
    }
  })

  it('each episode has a slug derived from filename', async () => {
    const episodes = await getAllEpisodes()
    for (const ep of episodes) {
      expect(ep.slug).toMatch(/^[0-9]{4}-[0-9]{2}-[0-9]{2}-|^undated-/)
      expect(ep.slug).not.toMatch(/\.md$/)
    }
  })

  it('each episode exposes hasYoutube boolean derived from youtube_url', async () => {
    const episodes = await getAllEpisodes()
    for (const ep of episodes) {
      expect(typeof ep.hasYoutube).toBe('boolean')
      if (ep.frontmatter.youtube_url) {
        expect(ep.hasYoutube).toBe(true)
      } else {
        expect(ep.hasYoutube).toBe(false)
      }
    }
  })

  it('returns thumbnailUrl from override, video_id, or null', async () => {
    const episodes = await getAllEpisodes()
    for (const ep of episodes) {
      if (ep.frontmatter.thumbnail_override) {
        expect(ep.thumbnailUrl).toBe(ep.frontmatter.thumbnail_override)
      } else if (ep.frontmatter.youtube_video_id) {
        expect(ep.thumbnailUrl).toBe(
          `https://i.ytimg.com/vi/${ep.frontmatter.youtube_video_id}/maxresdefault.jpg`
        )
      } else {
        expect(ep.thumbnailUrl).toBeNull()
      }
    }
  })

  it('points every site-relative thumbnail_override at a file in public/', async () => {
    const episodes = await getAllEpisodes()
    for (const ep of episodes) {
      const override = ep.frontmatter.thumbnail_override
      if (override && override.startsWith('/')) {
        expect(fs.existsSync(path.join(process.cwd(), 'public', override))).toBe(true)
      }
    }
  })
})
