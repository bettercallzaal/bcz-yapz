import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { StartHere, START_HERE } from '../_components/StartHere'
import GuestRoute from '../guest/page'
import { BCZ_YAPZ_PAGE } from '@/lib/config'
import { episodeCanonicalPath } from '@/lib/episode-path'
import { getAllEpisodes } from '@/lib/episodes'

describe('a first visit', () => {
  it('says what the show is without web3 words', () => {
    expect(BCZ_YAPZ_PAGE.tagline).toContain('video interview show')
    expect(BCZ_YAPZ_PAGE.tagline).not.toMatch(/web3|on-?chain|crypto|nft|\u2014/i)
  })

  it('links both start-here episodes, and both have a video', async () => {
    const episodes = await getAllEpisodes()
    const html = renderToStaticMarkup(<StartHere episodes={episodes} />)
    for (const { slug, line } of START_HERE) {
      const ep = episodes.find((item) => item.slug === slug)
      expect(ep?.frontmatter.youtube_video_id, slug).toBeTruthy()
      expect(html).toContain(`href="${episodeCanonicalPath(ep!, episodes)}"`)
      expect(html).toContain(line)
    }
  })

  it('tells a guest how long, where and what about', async () => {
    const html = renderToStaticMarkup(await GuestRoute())
    expect(html).toContain('About 20 to 50 minutes.')
    expect(html).toContain('A video call with Zaal.')
    expect(html).toContain('Your story, what you do and what is next.')
    expect(html).not.toMatch(/building/i)
  })
})
