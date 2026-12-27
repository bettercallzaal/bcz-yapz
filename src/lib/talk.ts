import type { TranscriptParagraph } from './transcript'

/** A few transcript lines read as one paragraph, with one time beside it. */
export type TalkGroup = TranscriptParagraph[]

const GROUP_SECONDS = 22
const GROUP_LETTERS = 240

/**
 * Some transcripts mark every line. Joined, a time shows about every 20 seconds.
 * Lines from `videoEnd` on, which have no video to jump to, never join earlier ones.
 */
export function groupTalk(lines: readonly TranscriptParagraph[], videoEnd = Infinity): TalkGroup[] {
  const groups: TalkGroup[] = []
  for (const line of lines) {
    const open = groups.at(-1)
    const letters = open?.reduce((sum, item) => sum + item.text.length, 0) ?? 0
    const sameSide = open !== undefined && open[0].startSec < videoEnd === line.startSec < videoEnd
    if (open && sameSide && letters < GROUP_LETTERS && line.startSec - open[0].startSec < GROUP_SECONDS) open.push(line)
    else groups.push([line])
  }
  return groups
}

/** The last item that has started by `sec`, or -1. */
export function indexAt(starts: readonly number[], sec: number): number {
  let i = -1
  while (i + 1 < starts.length && starts[i + 1] <= sec + 0.15) i++
  return i
}

export interface TalkHit {
  sec: number
  before: string
  match: string
  after: string
}

/** Where a word is said, one hit for each paragraph that holds it. */
export function findInTalk(groups: readonly TalkGroup[], query: string): TalkHit[] {
  const wanted = query.trim().toLowerCase()
  if (wanted.length < 2) return []
  return groups.flatMap((group) => {
    const all = group.map((line) => line.text).join(' ')
    const at = all.toLowerCase().indexOf(wanted)
    if (at < 0) return []
    let read = 0
    let sec = group[0].startSec
    for (const line of group) {
      if (read > at) break
      sec = line.startSec
      read += line.text.length + 1
    }
    const from = at > 45 ? all.lastIndexOf(' ', at - 45) + 1 : 0
    const to = Math.min(all.length, at + wanted.length + 70)
    return [
      {
        sec,
        before: (from > 0 ? '... ' : '') + all.slice(from, at),
        match: all.slice(at, at + wanted.length),
        after: all.slice(at + wanted.length, to) + (to < all.length ? ' ...' : ''),
      },
    ]
  })
}
