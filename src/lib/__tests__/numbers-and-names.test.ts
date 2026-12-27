import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { getAllEpisodes } from '../episodes'
import {
  episodeByShortName,
  episodeCanonicalPath,
  episodeSharePath,
  numbersOutOfDateOrder,
  shortNameProblems,
} from '../episode-path'
import type { Episode } from '../types'

function stub(slug: string, episode: number, displayDate: string, short_name?: string): Episode {
  return {
    slug,
    hasYoutube: false,
    displayDate,
    thumbnailUrl: '',
    durationMin: null,
    frontmatter: { episode, short_name },
  } as Episode
}

/**
 * Every first part of an address the site already answers: the folders and
 * files of src/app and public, without their extension, plus the names Next
 * and the feed readers ask for. A short name equal to one of these would never
 * open, because the page wins.
 */
function pagesOfTheSite(): Set<string> {
  const taken = new Set(['_next', 'api', 'ep', 'favicon', 'feed', 'index', 'robots', 'rss', 'sitemap', 'manifest'])
  for (const dir of ['src/app', 'public']) {
    for (const name of fs.readdirSync(path.join(process.cwd(), dir))) {
      if (/^[_[(.]/.test(name)) continue
      taken.add(name.toLowerCase())
      taken.add(name.toLowerCase().replace(/\..*$/, ''))
    }
  }
  return taken
}

describe('episode numbers follow the dates', () => {
  it('has no episode dated before the one numbered below it', async () => {
    expect(numbersOutOfDateOrder(await getAllEpisodes())).toEqual([])
  })

  it('numbers the catalog 1 to the last with none missing', async () => {
    const numbers = (await getAllEpisodes()).map((ep) => ep.frontmatter.episode).sort((a, b) => a! - b!)
    expect(numbers).toEqual(numbers.map((_n, i) => i + 1))
  })

  it('lets two episodes on one day keep the order they have', async () => {
    const episodes = await getAllEpisodes()
    const at = (n: number) => episodes.find((ep) => ep.frontmatter.episode === n)
    // Recorded the same day. 9 stays 9 and 10 stays 10.
    expect(at(9)?.slug).toBe('2026-02-23-snax-pizza-dao')
    expect(at(10)?.slug).toBe('2026-02-23-giu-pinetree')
    expect(at(9)?.displayDate).toBe(at(10)?.displayDate)
    const sameDay = [stub('a', 1, '2026-01-01'), stub('b', 2, '2026-02-23'), stub('c', 3, '2026-02-23')]
    expect(numbersOutOfDateOrder(sameDay)).toEqual([])
    expect(numbersOutOfDateOrder([sameDay[0], { ...sameDay[1], slug: 'c' }, { ...sameDay[2], slug: 'b' }])).toEqual([])
  })

  it('fails on the order the catalog had before 26 Dec 2026', () => {
    // 32 was dated in August, before 21 to 31, and 22 was dated after 23, 24 and 25.
    const before = [
      stub('fotocaster', 20, '2026-05-12'),
      stub('danny', 21, '2026-10-07'),
      stub('gigi', 22, '2026-10-30'),
      stub('gabriel', 23, '2026-10-13'),
      stub('iman', 31, '2026-11-26'),
      stub('dank-phart', 32, '2026-08-26'),
    ]
    expect(numbersOutOfDateOrder(before)).toEqual([
      'episode 23 (2026-10-13) is dated before episode 22 (2026-10-30)',
      'episode 32 (2026-08-26) is dated before episode 31 (2026-11-26)',
    ])
  })

  it('gives the nine renumbered episodes the numbers Zaal approved', async () => {
    const episodes = await getAllEpisodes()
    const number = (slug: string) => episodes.find((ep) => ep.slug === slug)?.frontmatter.episode
    expect({
      dank: number('2026-08-26-dank-phart'),
      danny: number('2026-10-07-danny-p2e-inferno'),
      gigi: number('2026-10-30-gigi-lit-studio'),
      retrospect: number('2026-11-14-retrospect'),
      chappell: number('2026-11-14-sr-chappell'),
      krem: number('2026-11-17-krem-beats'),
      moses: number('2026-11-21-moses-polyraiders'),
      gneric: number('2026-11-22-gneric-vibez'),
      iman: number('2026-11-26-iman-afrikah-songchainn'),
    }).toEqual({ dank: 21, danny: 22, gigi: 26, retrospect: 27, chappell: 28, krem: 29, moses: 30, gneric: 31, iman: 32 })
  })
})

describe('short guest names', () => {
  it('gives every episode one, with no clash and no page of the site taken', async () => {
    expect(shortNameProblems(await getAllEpisodes(), pagesOfTheSite())).toEqual([])
  })

  it('knows the pages a name must not take', () => {
    const taken = pagesOfTheSite()
    for (const page of ['live', 'guest', 'guests', 'about', 'subscribe', 'topics', 'ep', 'api', 'admin', 'jubjub', 'thumbnails']) {
      expect(taken.has(page), page).toBe(true)
    }
  })

  it('fails when two names clash, one is a page, or one is missing', () => {
    const list = [
      stub('2026-01-01-gigi', 1, '2026-01-01', 'gigi'),
      stub('2026-02-01-gigi-again', 2, '2026-02-01', 'gigi'),
      stub('2026-03-01-live', 3, '2026-03-01', 'live'),
      stub('2026-04-01-nobody', 4, '2026-04-01'),
    ]
    expect(shortNameProblems(list, pagesOfTheSite())).toEqual([
      '2026-02-01-gigi-again and 2026-01-01-gigi share "gigi"',
      '2026-03-01-live: "live" is already a page of the site',
      '2026-04-01-nobody has no short_name',
    ])
    // A shared name opens neither episode, and neither is shared by it.
    expect(episodeByShortName(list, 'gigi')).toBeNull()
    expect(episodeSharePath(list[0], list)).toBe('/ep/1')
  })

  it('opens Gigi at /gigi and shares that address, while the page stays at its number', async () => {
    const episodes = await getAllEpisodes()
    const gigi = episodeByShortName(episodes, 'gigi')
    expect(gigi?.slug).toBe('2026-10-30-gigi-lit-studio')
    expect(episodeSharePath(gigi!, episodes)).toBe('/gigi')
    expect(episodeCanonicalPath(gigi!, episodes)).toBe('/ep/26')
    expect(episodeByShortName(episodes, 'no-such-guest')).toBeNull()
  })

  it('keeps the plain name for the first visit when a guest comes back', () => {
    const list = [stub('2026-10-30-gigi', 26, '2026-10-30', 'gigi'), stub('2027-03-01-gigi', 40, '2027-03-01', 'gigi-2')]
    expect(shortNameProblems(list, pagesOfTheSite())).toEqual([])
    expect(episodeByShortName(list, 'gigi')?.slug).toBe('2026-10-30-gigi')
    expect(episodeByShortName(list, 'gigi-2')?.slug).toBe('2027-03-01-gigi')
  })
})
