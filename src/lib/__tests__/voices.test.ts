import { describe, expect, it } from 'vitest'
import { getAllEpisodes } from '../episodes'
import { parseTranscript } from '../transcript'
import { talkShape, talkTurns, voiceLines } from '../voices'

const line = (startSec: number, text: string) => ({ startSec, anchor: `t-${startSec}`, text })

describe('who is talking', () => {
  it('names Zaal and the guest only when the transcript does', () => {
    const lines = voiceLines(
      [line(0, 'Zaal: hello there'), line(5, 'Aaron: hi'), line(9, 'Speaker 3: hey'), line(12, 'one thing: listen')],
      'Aaron'
    )
    expect(lines.map((l) => l.who)).toEqual(['host', 'guest', null, null])
    expect(lines.map((l) => l.text)).toEqual(['hello there', 'hi', 'Speaker 3: hey', 'one thing: listen'])
  })

  it('never guesses: an episode without names in its transcript has none', async () => {
    for (const ep of await getAllEpisodes()) {
      const said = parseTranscript(ep.slug)?.paragraphs ?? []
      for (const [i, l] of voiceLines(said, ep.frontmatter.guest).entries()) {
        if (l.who) expect(said[i].text, ep.slug).toMatch(/^\*{0,2}[^:]{1,30}:\s/)
        else expect(l.text).toBe(said[i].text)
      }
    }
  })

  it('keeps every line, in order, and starts a new paragraph when the other person talks', () => {
    const lines = voiceLines([line(0, 'Zaal: a'), line(2, 'Zaal: b'), line(4, 'Aaron: c')], 'Aaron')
    const turns = talkTurns(lines)
    expect(turns.map((t) => [t.who, t.group.length])).toEqual([['host', 2], ['guest', 1]])
    expect(turns.flatMap((t) => t.group).map((l) => l.startSec)).toEqual([0, 2, 4])
  })
})

describe('the shape of the talk', () => {
  it('is tall where a lot is said, and one colour when nobody is named', () => {
    const lines = voiceLines([line(0, 'one two three four five six seven eight'), line(10, 'one')], 'Aaron')
    const shape = talkShape(lines, 20, 4)
    expect(shape.host).toBe('')
    expect(shape.guest).toHaveLength(4)
    expect(parseInt(shape.guest[0], 36)).toBeGreaterThan(parseInt(shape.guest[3], 36))
  })

  it('is empty without words or a length', () => {
    expect(talkShape([], 100, 10)).toEqual({ host: '', guest: '' })
    expect(talkShape(voiceLines([line(0, 'a')], 'x'), 0, 10)).toEqual({ host: '', guest: '' })
  })
})

describe('the speaker mark', () => {
  it('is never shown, and starts a new paragraph there', async () => {
    let marks = 0
    for (const ep of await getAllEpisodes()) {
      const said = parseTranscript(ep.slug)?.paragraphs ?? []
      expect(said.filter((l) => l.text.includes('>>')), ep.slug).toEqual([])
      expect(new Set(said.map((l) => l.anchor)).size).toBe(said.length)
      const firsts = new Set(talkTurns(voiceLines(said, ep.frontmatter.guest)).map((t) => t.group[0].anchor))
      for (const l of said.filter((s) => s.turn)) {
        marks++
        expect(firsts.has(l.anchor), `${ep.slug} ${l.anchor}`).toBe(true)
      }
    }
    expect(marks).toBeGreaterThan(0)
  })
})
