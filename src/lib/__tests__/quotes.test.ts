import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { callStills } from '../calls'
import { getAllEpisodes } from '../episodes'
import { ARCHIVE_QUOTES, OPENING_QUOTES, openingQuotes } from '../quotes'
import { parseTranscript } from '../transcript'

// Letters and digits only, so line breaks, case and punctuation do not matter. The words do.
const words = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

describe('guest quotes', () => {
  it.each([...OPENING_QUOTES, ...ARCHIVE_QUOTES])('$slug said exactly that, at that time', (quote) => {
    const lines = parseTranscript(quote.slug)?.paragraphs ?? []
    const start = lines.findIndex((line) => line.startSec === quote.lineSec)
    expect(start, 'no transcript line starts there').toBeGreaterThanOrEqual(0)
    const said = words(lines.slice(start, start + 4).map((line) => line.text).join(' '))
    expect(said).toContain(words(quote.text))
    expect(quote.sec).toBeGreaterThanOrEqual(quote.lineSec)
  })

  it('has a picture for every guest who speaks', async () => {
    const stills = callStills(await getAllEpisodes())
    for (const quote of ARCHIVE_QUOTES) expect(stills).toHaveProperty([quote.slug])
    for (const quote of OPENING_QUOTES) {
      expect(fs.existsSync(path.join(process.cwd(), `public/calls/talk-${quote.slug}.webp`))).toBe(true)
    }
  })

  it('links every opening quote to its words', async () => {
    const quotes = openingQuotes(await getAllEpisodes())
    expect(quotes).toHaveLength(OPENING_QUOTES.length)
    for (const quote of quotes) expect(quote.href).toMatch(/^\/ep\/\d+#t-\d+$/)
  })
})
