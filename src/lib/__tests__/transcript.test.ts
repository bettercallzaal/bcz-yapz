import { readdirSync } from 'node:fs'
import { expect, it } from 'vitest'
import { getAllEpisodes } from '../episodes'
import { chapterToSec } from '../chapters'
import { parseTranscript } from '../transcript'

it('validates every episode including pending transcripts', async () => {
  const episodes = await getAllEpisodes()
  const files = readdirSync('content/transcripts').filter(name => name.endsWith('.md'))
  // A schema failure must not silently remove an episode from this check.
  expect(episodes).toHaveLength(files.length)

  for (const { slug, frontmatter: fm, durationMin } of episodes) {
    const transcript = parseTranscript(slug)!
    const starts = transcript.paragraphs.map(p => p.startSec)
    const chapters = fm.chapters ?? []
    const titleGuest = fm.title.split('w/')[1]?.split(/ from | \(/)[0]
    expect([fm.guest, fm.guest_alias].filter(Boolean), slug).toContain(titleGuest)
    expect(fm.summary.trim(), slug).toBeTruthy()
    expect(starts, slug).toEqual([...starts].sort((a, b) => a - b))
    if (!starts.length) {
      expect(chapters, slug).toHaveLength(0)
      expect(fm.takeaways, slug).toBeUndefined()
      continue
    }

    expect(fm.topics.length, slug).toBeGreaterThan(0)
    expect(fm.takeaways?.length, slug).toBeGreaterThanOrEqual(3)
    expect(fm.takeaways?.length, slug).toBeLessThanOrEqual(5)
    expect(chapters.length, slug).toBeGreaterThan(0)
    let previous = -1
    for (const chapter of chapters) {
      const sec = chapterToSec(chapter.timestamp)
      expect(sec, slug).toBeGreaterThan(previous)
      expect(sec, slug).toBeLessThanOrEqual(transcript.durationSec)
      expect(sec, slug).toBeLessThanOrEqual(durationMin! * 60)
      expect(starts, slug).toContain(sec)
      if (chapter.title.startsWith('Opening with ')) {
        expect(chapter.title, slug).toBe('Opening with ' + fm.guest)
      }
      previous = sec
    }
  }
})

it('keeps each first anchor and numbers later lines at the same second', async () => {
  let collisions = 0
  for (const { slug } of await getAllEpisodes()) {
    const ids = new Set<string>()
    for (const { startSec, anchor } of parseTranscript(slug)!.paragraphs) {
      const base = 't-' + startSec
      let expected = base
      let index = 1
      while (ids.has(expected)) expected = base + '-' + ++index
      if (index > 1) collisions++
      expect(anchor, slug).toBe(expected)
      ids.add(anchor)
    }
  }
  expect(collisions).toBeGreaterThan(0)
})
