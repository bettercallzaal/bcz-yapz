import { describe, it, expect } from 'vitest'
import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ArchiveTabs } from '../_components/ArchiveTabs'
import { FeaturedEpisode } from '../_components/FeaturedEpisode'
import HomePage from '../page'
import { EpisodeList } from '../_components/EpisodeList'
import { getAllEpisodes } from '@/lib/episodes'
import type { Episode } from '@/lib/types'

// Walk the element tree the page returns and find the EpisodeList element,
// wherever it sits (directly in <main>, or inside a wrapper such as tabs).
function findByType(node: unknown, type: unknown): ReactElement | null {
  if (!node || typeof node !== 'object') return null
  if (Array.isArray(node)) {
    for (const n of node) {
      const hit = findByType(n, type)
      if (hit) return hit
    }
    return null
  }
  const el = node as ReactElement<{ children?: unknown; panels?: { yapz: unknown } }>
  if (el.type === type) return el
  if (el.type === ArchiveTabs) return findByType(el.props.panels?.yapz, type)
  return findByType(el.props?.children, type)
}

describe('home page episode list', () => {
  it('passes every episode to the list, the featured one included', async () => {
    const all = await getAllEpisodes()
    const tree = await HomePage()
    const list = findByType(tree, EpisodeList) as ReactElement<{
      episodes: Episode[]
      featuredSlug?: string
    }> | null
    expect(list).not.toBeNull()
    expect(list!.props.episodes).toHaveLength(all.length)
    expect(list!.props.episodes[0].slug).toBe(all[0].slug)
    expect(list!.props.featuredSlug).toBe(all[0].slug)
    expect(list!.props.episodes.map(ep => ep.slug)).toEqual(all.map(ep => ep.slug))
  })

  it('shows the featured summary once and keeps the other archive summaries', async () => {
    const episodes = (await getAllEpisodes()).slice(0, 2).map((ep, i) => ({
      ...ep,
      frontmatter: { ...ep.frontmatter, summary: `Unique summary ${i}` },
    }))
    const featured = episodes[1]
    const html = renderToStaticMarkup(
      <>
        <FeaturedEpisode episode={featured} />
        <EpisodeList episodes={episodes} chaptersBySlug={{}} featuredSlug={featured.slug} />
      </>
    )
    expect(html.match(/Unique summary 1/g)).toHaveLength(1)
    expect(html.match(/Unique summary 0/g)).toHaveLength(1)
    expect(html).toContain('(2)')
  })
})
