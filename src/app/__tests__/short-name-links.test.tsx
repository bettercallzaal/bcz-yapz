import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { getAllEpisodes } from '@/lib/episodes'
import NumberPage, { generateStaticParams } from '../[num]/page'
import EpisodePage from '../ep/[slug]/page'

vi.mock('../_components/Comments', () => ({ Comments: () => null }))

// Next marks a redirect in the error it throws: NEXT_REDIRECT;<type>;<to>;<status>;
const goesTo = (to: string, status: number) => ({ digest: expect.stringMatching(new RegExp(`;${to};${status};$`)) })

describe('bczyapz.com/<number> and bczyapz.com/<short name>', () => {
  it('builds a page for every number and every short name', async () => {
    const params = (await generateStaticParams()).map((p) => p.num)
    const episodes = await getAllEpisodes()
    for (const ep of episodes) {
      expect(params).toContain(String(ep.frontmatter.episode))
      expect(params).toContain(ep.frontmatter.short_name)
    }
    expect(new Set(params).size).toBe(params.length)
  })

  it('sends /gigi and /26 to the same episode, by a redirect a browser does not keep', async () => {
    await expect(NumberPage({ params: Promise.resolve({ num: 'gigi' }) })).rejects.toMatchObject(goesTo('/ep/26', 307))
    await expect(NumberPage({ params: Promise.resolve({ num: '26' }) })).rejects.toMatchObject(goesTo('/ep/26', 307))
  })

  it('sends the long address to the numbered page by a redirect a browser does not keep', async () => {
    await expect(
      EpisodePage({ params: Promise.resolve({ slug: '2026-10-30-gigi-lit-studio' }) })
    ).rejects.toMatchObject(goesTo('/ep/26', 307))
  })

  it('has no page for a name nobody has', async () => {
    await expect(NumberPage({ params: Promise.resolve({ num: 'nobody-at-all' }) })).rejects.toMatchObject({
      digest: expect.stringContaining('404'),
    })
  })

  it('puts the name address, not the number, in the share buttons', async () => {
    const html = renderToStaticMarkup(await EpisodePage({ params: Promise.resolve({ slug: '26' }) }))
    expect(html).toContain(encodeURIComponent('https://bczyapz.com/gigi'))
    expect(html).not.toContain(encodeURIComponent('https://bczyapz.com/ep/26'))
    // The page itself still names its numbered address as the one to index.
    expect(html).toContain('https://bczyapz.com/ep/26')
  })
})
