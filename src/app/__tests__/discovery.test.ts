import { describe, expect, it } from 'vitest'
import { getAllEpisodes } from '@/lib/episodes'
import { relatedEpisodes } from '@/lib/related'
import { parseTranscript } from '@/lib/transcript'
import { topicLabel } from '@/lib/topic-label'
import sitemap from '../sitemap'
import { GET } from '../search-index-v2.json/route'
import type { SearchEpisode } from '@/lib/search'

describe('archive discovery', () => {
  it('keeps full paragraphs and their exact timestamp links', async () => {
    const { docs }: { docs: SearchEpisode[] } = await (await GET()).json()
    expect(docs.length).toBeGreaterThan(0)
    for (const { slug, paragraphs } of docs) {
      expect(paragraphs).toEqual(parseTranscript(slug)?.paragraphs)
    }
  })

  it('falls back to other episodes when a guest has no topics', async () => {
    const pool = await getAllEpisodes()
    const current = { ...pool[0], frontmatter: { ...pool[0].frontmatter, topics: [] } }
    expect(relatedEpisodes(current, pool, 2)).toEqual(pool.slice(1, 3))
  })

  it('retains every topic and excludes published number aliases', async () => {
    const urls = new Set((await sitemap()).map(({ url }) => new URL(url).pathname))
    for (const { frontmatter: fm } of await getAllEpisodes()) {
      expect(urls.has(`/${fm.episode}`)).toBe(false)
      for (const tag of fm.topics) expect(urls.has(`/topic/${tag}`)).toBe(true)
    }
    expect(topicLabel('music-nfts')).toBe('Music NFTs')
  })
})
