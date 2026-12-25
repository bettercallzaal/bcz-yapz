import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { episodeCanonicalPath } from '@/lib/episode-path'
import { getAllEpisodes } from '@/lib/episodes'
import type { Episode } from '@/lib/types'
import { HeroSection } from '../_components/HeroSection'
import EpisodePage from '../ep/[slug]/page'
import SubscribePage from '../subscribe/page'

vi.mock('../_components/Comments', () => ({ Comments: () => null }))

async function pageHtml(ep: Episode, all: Episode[]) {
  const slug = episodeCanonicalPath(ep, all).replace('/ep/', '')
  return renderToStaticMarkup(await EpisodePage({ params: Promise.resolve({ slug }) }))
}

describe('links and labels that match what is really there', () => {
  it('does not link Apple Podcasts or Spotify before the show is on them', () => {
    const html = renderToStaticMarkup(<SubscribePage />)
    expect(html).toContain('Apple Podcasts')
    expect(html).not.toContain('podcasts.apple.com')
    expect(html).not.toContain('open.spotify.com')
  })

  it('names the newsletter in the sign-up heading and does not pulse as if live', () => {
    const html = renderToStaticMarkup(<HeroSection />)
    expect(html).toContain('Get The ZAO newsletter by email')
    expect(html).not.toContain('animate-ping')
  })

  it('shows the length and the guest links on an episode page', async () => {
    const all = await getAllEpisodes()
    const untimed = all.find((e) => !e.frontmatter.duration_min && e.durationMin)!
    expect(await pageHtml(untimed, all)).toContain(`${untimed.durationMin} min`)
    const yerb = all.find((e) => e.frontmatter.guest_links.includes('farcaster: @yerbearserker'))!
    const html = await pageHtml(yerb, all)
    expect(html).toContain('href="https://farcaster.xyz/yerbearserker"')
  })
})
