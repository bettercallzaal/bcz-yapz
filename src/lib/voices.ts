import { groupTalk, type TalkGroup } from './talk'
import type { TranscriptParagraph } from './transcript'

/** Who is talking, when the transcript says so. */
export type Voice = 'host' | 'guest' | null

export interface VoiceLine extends TranscriptParagraph {
  who: Voice
}

/**
 * How much is said in each slice of the talk, counted from the transcript.
 * One character a slice, 0 to z. `host` is empty when nobody is named.
 */
export interface TalkShape {
  host: string
  guest: string
}

const HOSTS = ['zaal', 'bettercallzaal']
const LABEL = /^\*{0,2}([\p{L}\d][\p{L}\d .'-]{0,28}?)\*{0,2}:\s+/u

function voiceOf(label: string, guest: string): Voice {
  const name = label.toLowerCase()
  if (HOSTS.includes(name)) return 'host'
  const known = guest.toLowerCase()
  return name === known || name === known.split(' ')[0] ? 'guest' : null
}

/** Reads the name at the start of each line. A name we do not know stays in the words. */
export function voiceLines(lines: readonly TranscriptParagraph[], guest: string): VoiceLine[] {
  return lines.map((line) => {
    const label = LABEL.exec(line.text)
    const who = label ? voiceOf(label[1], guest) : null
    return { ...line, who, text: label && who ? line.text.slice(label[0].length) : line.text }
  })
}

export interface TalkTurn {
  who: Voice
  group: TalkGroup
}

/** Paragraphs to read, a new one whenever someone else starts. */
export function talkTurns(lines: readonly VoiceLine[], videoEnd?: number): TalkTurn[] {
  const runs: VoiceLine[][] = []
  for (const line of lines) {
    const run = runs.at(-1)
    if (run && !line.turn && run[0].who === line.who) run.push(line)
    else runs.push([line])
  }
  return runs.flatMap((run) =>
    groupTalk(
      run.map(({ startSec, anchor, text }) => ({ startSec, anchor, text })),
      videoEnd
    ).map((group) => ({ who: run[0].who, group }))
  )
}

export function talkShape(lines: readonly VoiceLine[], lengthSec: number, slices: number): TalkShape {
  if (lines.length === 0 || lengthSec <= 0) return { host: '', guest: '' }
  const host = new Array<number>(slices).fill(0)
  const guest = new Array<number>(slices).fill(0)
  const wide = lengthSec / slices
  lines.forEach((line, i) => {
    const from = line.startSec
    const to = Math.min(lengthSec, Math.max(from + 1, lines[i + 1]?.startSec ?? lengthSec))
    if (from >= lengthSec) return
    const perSec = line.text.split(' ').length / (to - from)
    const into = line.who === 'host' ? host : guest
    for (let s = Math.floor(from / wide); s < slices && s * wide < to; s++) {
      into[s] += perSec * (Math.min(to, (s + 1) * wide) - Math.max(from, s * wide))
    }
  })
  const most = Math.max(...host, ...guest, 0.001)
  const write = (list: number[]) => list.map((n) => Math.round((n / most) * 35).toString(36)).join('')
  return { host: host.some((n) => n > 0) ? write(host) : '', guest: write(guest) }
}
