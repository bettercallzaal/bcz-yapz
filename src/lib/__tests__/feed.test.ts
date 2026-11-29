import { describe, it, expect } from 'vitest'
import { XMLParser, XMLValidator } from 'fast-xml-parser'
import { getAllEpisodes } from '../episodes'
import { buildFeedXml, FEED_OWNER_EMAIL } from '../feed'
import type { Episode } from '../types'

interface FeedItem {
  title: string
  link: string
  guid: string | { '#text': string }
  pubDate?: string
  description: string
  enclosure?: { '@_url': string }
  'itunes:summary': string
  'itunes:episode'?: number
  'itunes:image'?: { '@_href': string }
}

function parseFeed(xml: string) {
  const parser = new XMLParser({ ignoreAttributes: false, isArray: (name) => name === 'item' })
  const doc = parser.parse(xml) as {
    rss: {
      '@_version': string
      channel: {
        title: string
        'itunes:owner': { 'itunes:email': string }
        item?: FeedItem[]
      }
    }
  }
  return doc.rss
}

function fakeEpisode(overrides: Partial<Episode['frontmatter']>, ep: Partial<Episode> = {}): Episode {
  return {
    slug: 'undated-test-guest',
    hasYoutube: false,
    displayDate: null,
    thumbnailUrl: null,
    durationMin: null,
    ...ep,
    frontmatter: {
      guest: 'Test & <Guest>',
      topics: [],
      summary: 'A summary with "quotes" and ]]> in it',
      ...overrides,
    } as Episode['frontmatter'],
  }
}

describe('buildFeedXml', () => {
  it('is well-formed RSS 2.0 with one item per episode, newest first', async () => {
    const episodes = await getAllEpisodes()
    const xml = buildFeedXml(episodes)

    expect(XMLValidator.validate(xml)).toBe(true)
    const rss = parseFeed(xml)
    expect(rss['@_version']).toBe('2.0')
    const items = rss.channel.item ?? []
    expect(items.length).toBe(episodes.length)
    expect(items.length).toBeGreaterThan(0)

    items.forEach((item, i) => {
      const ep = episodes[i]
      const url = `https://bczyapz.com/ep/${ep.slug}`
      expect(item.link).toBe(url)
      const guid = typeof item.guid === 'string' ? item.guid : item.guid['#text']
      expect(guid).toBe(url)
      expect(item.title).toBeTruthy()
      expect(item.description).toBeTruthy()
      expect(item['itunes:summary']).toBe(item.description)
      if (ep.displayDate) {
        expect(item.pubDate).toMatch(/^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/)
      }
      if (ep.frontmatter.episode) expect(item['itunes:episode']).toBe(ep.frontmatter.episode)
      if (ep.thumbnailUrl) expect(item['itunes:image']?.['@_href']).toMatch(/^https:\/\//)
      if (!ep.frontmatter.audio_url) expect(item.enclosure).toBeUndefined()
    })

    const dates = items.map((it) => (it.pubDate ? Date.parse(it.pubDate) : null))
    for (let i = 0; i + 1 < dates.length; i++) {
      const a = dates[i]
      const b = dates[i + 1]
      if (a !== null && b !== null) expect(a).toBeGreaterThanOrEqual(b)
    }
  })

  it('lists the ZAO owner email, not a personal address', async () => {
    const xml = buildFeedXml(await getAllEpisodes())
    expect(parseFeed(xml).channel['itunes:owner']['itunes:email']).toBe(FEED_OWNER_EMAIL)
    expect(FEED_OWNER_EMAIL).toBe('info@thezao.com')
    expect(xml).not.toContain('gmail.com')
  })

  it('escapes text, makes relative images absolute, and only adds a real enclosure', () => {
    const withAudio = fakeEpisode(
      {
        episode: 7,
        audio_url: 'https://media.example.com/ep7.mp3',
        audio_bytes: 1234,
      },
      {
        slug: '2026-01-01-test-guest',
        displayDate: '2026-01-01',
        thumbnailUrl: '/thumbnails/test.jpg',
      }
    )
    const noAudio = fakeEpisode({})
    const xml = buildFeedXml([withAudio, noAudio], new Date('2026-02-01T00:00:00Z'))

    expect(XMLValidator.validate(xml)).toBe(true)
    const items = parseFeed(xml).channel.item ?? []
    expect(items).toHaveLength(2)
    expect(items[0].enclosure?.['@_url']).toBe('https://media.example.com/ep7.mp3')
    expect(items[0]['itunes:image']?.['@_href']).toBe('https://bczyapz.com/thumbnails/test.jpg')
    expect(items[0].pubDate).toBe('Thu, 01 Jan 2026 00:00:00 GMT')
    expect(items[1].enclosure).toBeUndefined()
    expect(items[1].pubDate).toBeUndefined()
    expect(items[1]['itunes:image']).toBeUndefined()
  })
})
