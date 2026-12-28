import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { getAllEpisodes } from '@/lib/episodes'
import { playData, rowData } from '@/lib/play-data'
import type { Episode } from '@/lib/types'
import { FeaturedEpisode } from '../_components/FeaturedEpisode'
import EpisodePage from '../ep/[slug]/page'

vi.mock('../_components/Comments', () => ({ Comments: () => null }))

const withSound = (ep: Episode): Episode => ({
  ...ep,
  frontmatter: { ...ep.frontmatter, audio_url: 'https://media.example.com/a.mp3', audio_duration_sec: 600 },
})

describe('the podcast', () => {
  it('has a player for the newest episode, and asks YouTube for nothing until it is pressed', async () => {
    const all = await getAllEpisodes()
    const html = renderToStaticMarkup(<FeaturedEpisode episode={all[0]} episodes={all} />)
    expect(html).toContain('aria-label="Play"')
    expect(html).toContain('Back 15 seconds')
    expect(html).not.toContain('<iframe')
  })

  it('offers sound only when the episode has sound', async () => {
    const all = await getAllEpisodes()
    const silent = { ...all[0], frontmatter: { ...all[0].frontmatter, audio_url: undefined } }
    expect(playData(silent, all).track).toBeNull()
    expect(renderToStaticMarkup(<FeaturedEpisode episode={silent} episodes={all} />)).toContain('no sound-only version yet')
    const loud = withSound(all[0])
    expect(playData(loud, all).track?.audioUrl).toBe('https://media.example.com/a.mp3')
    expect(playData(loud, all).lengthSec).toBe(600)
    expect(renderToStaticMarkup(<FeaturedEpisode episode={loud} episodes={all} />)).toContain('aria-label="Sound or video"')
    expect(Object.keys(rowData(all))).toHaveLength(all.length)
  })

  it('does not link Spotify or Apple Podcasts before the show is on them', async () => {
    const all = await getAllEpisodes()
    const html = renderToStaticMarkup(<FeaturedEpisode episode={all[0]} episodes={all} />)
    expect(html).toContain('Hosted by Zaal')
    expect(html).not.toMatch(/Spotify|Apple Podcasts/)
  })

  it('keeps the transcript anchors that search links to', async () => {
    const html = renderToStaticMarkup(await EpisodePage({ params: Promise.resolve({ slug: '35' }) }))
    expect(html).toContain('id="t-0"')
    expect(html).toContain('Show notes')
  })
})
