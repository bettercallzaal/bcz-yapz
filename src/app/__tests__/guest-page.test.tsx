import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { getAllEpisodes } from '@/lib/episodes'
import { GUEST_EMAIL } from '@/lib/config'
import Page from '../guest/page'

describe('/guest', () => {
  it('counts the real episodes and offers the one shared email', async () => {
    const html = renderToStaticMarkup(await Page())
    const published = (await getAllEpisodes()).filter((e) => e.frontmatter.youtube_url)
    expect(html).toContain(`<b>${published.length}</b><span>episodes</span>`)
    expect(html).toContain(`mailto:${GUEST_EMAIL}?subject=`)
    expect(html).not.toContain('\u2014')
  })

  it('has a picture for everyone on the wall', async () => {
    const html = renderToStaticMarkup(await Page())
    const pictures = new Set([...html.matchAll(/guest(?:\/|%2F)(wall-\d+\.webp)/g)].map((m) => m[1]))
    expect(pictures.size).toBe(24)
    for (const file of pictures) {
      expect(existsSync(path.join(process.cwd(), 'public/guest', file)), file).toBe(true)
    }
  })

  it('quotes episode 31 word for word', async () => {
    const html = renderToStaticMarkup(await Page()).replaceAll('&#x27;', "'")
    const said = readFileSync('content/transcripts/2026-11-26-iman-afrikah-songchainn.md', 'utf8')
    for (const words of [
      'He was just like, yo, dude, I just found this really cool place where',
      "I know a person like you, you're going to have a blast. I'm like, all right,",
      'cool, point me in that direction. So, I started learning about the blockchain',
    ]) {
      expect(html).toContain(words)
      expect(said).toContain(words)
    }
  })
})
