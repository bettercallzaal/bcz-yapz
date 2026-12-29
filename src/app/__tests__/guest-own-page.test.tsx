import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { OwnPageView, nameSize, replyTo } from '../guest/[id]/OwnPage'
import Page, { metadata } from '../guest/[id]/page'
import sitemap from '../sitemap'
import { withoutSecrets } from '@/lib/analytics'

const guest = { name: 'Test Person', intro: 'Sings in a choir.', topics: ['The first show', 'What is next'] }
const view = (g: Parameters<typeof OwnPageView>[0]['guest']) => renderToStaticMarkup(<OwnPageView guest={g} email="host@example.com" />)

describe("a guest's own page", () => {
  it('is about that guest, and the reply is addressed with their name', () => {
    const html = view(guest)
    for (const words of [guest.name, guest.intro, ...guest.topics, 'About 20 to 50 minutes.']) expect(html).toContain(words)
    const mail = decodeURIComponent(replyTo('host@example.com', guest.name))
    expect(mail).toContain('mailto:host@example.com?subject=BCZ YapZ: Test Person')
    expect(html).not.toMatch(/\u2014|booked|web3/i)
  })

  it('without the key is a plain invite to /guest, and shows no words while opening', () => {
    expect(view(null)).toContain('href="/guest"')
    expect(view(null)).not.toContain('mailto:')
    expect(view('opening')).not.toContain('<h1')
  })

  it('works with no topics, and steps a long name down', () => {
    expect(view({ ...guest, topics: [] })).not.toContain('What you could talk about')
    const size = (name: string) => parseFloat(String(nameSize(name).fontSize))
    expect(size('Bartholomew Featherstonehaugh Montgomery')).toBeLessThan(size('Test Person'))
  })

  it('is not found for a made-up or unsafe id', async () => {
    for (const id of ['zzzzzzzzzz', '../../etc', 'SHORT', '']) {
      await expect(Page({ params: Promise.resolve({ id }) })).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404|NEXT_NOT_FOUND/)
    }
  })

  it('stays out of search and the sitemap, with a share card that names nobody', async () => {
    expect(metadata.robots).toEqual({ index: false, follow: false })
    expect(metadata.title).toBe('An open seat on BCZ YapZ')
    expect((await sitemap()).some((entry) => /\/guest\/./.test(entry.url))).toBe(false)
  })

  it('never tells analytics about the page or the key', () => {
    const seen = (url: string) => withoutSecrets({ type: 'pageview', url })
    expect(seen('https://bczyapz.com/guest/abcde12345#secret')).toBeNull()
    expect(seen('https://bczyapz.com/guest#x')?.url).toBe('https://bczyapz.com/guest')
    expect(seen('https://bczyapz.com/ep/17?q=a')?.url).toBe('https://bczyapz.com/ep/17?q=a')
  })
})
