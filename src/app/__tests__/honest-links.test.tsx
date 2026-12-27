import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { episodeCanonicalPath } from '@/lib/episode-path'
import { getAllEpisodes } from '@/lib/episodes'
import { guestLinks } from '@/lib/guest-links'
import type { Episode } from '@/lib/types'
import AboutPage from '../about/page'
import PressPage from '../press/page'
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
    const timed = all.filter((e) => e.durationMin)
    const ep = timed.find((e) => !e.frontmatter.duration_min) ?? timed[0]
    expect(ep, 'no episode has a length').toBeDefined()
    expect(await pageHtml(ep, all)).toContain(`${ep.durationMin} min`)
    const linked = all.find((e) => guestLinks(e.frontmatter.guest_links).length > 0)
    expect(linked, 'no episode has guest links').toBeDefined()
    const [first] = guestLinks(linked!.frontmatter.guest_links)
    expect(await pageHtml(linked!, all)).toContain(`href="${first.url}"`)
  })

  it('does not call the feed ready for podcast apps on About or Press', async () => {
    for (const Page of [AboutPage, PressPage]) {
      const html = renderToStaticMarkup(await Page())
      expect(html).toContain('No audio yet.')
      expect(html).not.toMatch(/Apple|Spotify|Overcast/)
    }
  })
})
