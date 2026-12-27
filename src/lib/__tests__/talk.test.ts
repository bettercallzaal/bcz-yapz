import { describe, expect, it } from 'vitest'
import { getAllEpisodes } from '../episodes'
import { findInTalk, groupTalk, indexAt } from '../talk'
import { parseTranscript } from '../transcript'

const line = (startSec: number, text: string) => ({ startSec, anchor: `t-${startSec}`, text })

describe('the talk', () => {
  it('keeps every transcript line, in order, when it joins them', async () => {
    for (const { slug } of await getAllEpisodes()) {
      const lines = parseTranscript(slug)?.paragraphs ?? []
      expect(groupTalk(lines).flat(), slug).toEqual(lines)
    }
  })

  it('starts a new paragraph after about 20 seconds', () => {
    expect(groupTalk([line(0, 'a'), line(10, 'b'), line(30, 'c')]).map((g) => g.length)).toEqual([2, 1])
    expect(groupTalk([line(0, 'a'), line(10, 'b')], 8).map((g) => g.length)).toEqual([1, 1])
  })

  it('knows which line is being said', () => {
    expect(indexAt([5, 10, 20], 0)).toBe(-1)
    expect(indexAt([5, 10, 20], 12)).toBe(1)
    expect(indexAt([5, 10, 20], 99)).toBe(2)
  })

  it('finds a word at the line that says it, whatever the case', () => {
    const groups = [[line(0, 'Hello there'), line(4, 'from Maine today')], [line(40, 'nothing')]]
    expect(findInTalk(groups, 'maine')).toEqual([
      { sec: 4, before: 'Hello there from ', match: 'Maine', after: ' today' },
    ])
    expect(findInTalk(groups, 'm')).toEqual([])
  })
})
