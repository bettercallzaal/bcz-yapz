import fs from 'node:fs'
import path from 'node:path'

export interface Chapter {
  timestamp: string
  title: string
}

export function chapterToSec(timestamp: string): number {
  return timestamp.split(':').reduce((seconds, field) => seconds * 60 + Number(field), 0)
}

// YouTube description drafts have their own chapters separate from the site.
const DESCRIPTIONS_DIR = path.join(
  process.cwd(),
  'content/youtube-descriptions'
)

const CHAPTER_LINE = /^(\d{1,2}:\d{2}(?::\d{2})?)\s*-\s*(.+)$/

// YouTube style: no leading zero on the first field ("00:00" -> "0:00", "01:05:00" -> "1:05:00").
export function normalizeTimestamp(ts: string): string {
  return ts.replace(/^0(\d)/, '$1')
}

export async function parseChapters(slug: string): Promise<Chapter[] | null> {
  const filepath = path.join(DESCRIPTIONS_DIR, `${slug}.md`)
  if (!fs.existsSync(filepath)) return null

  const raw = fs.readFileSync(filepath, 'utf-8')
  const lines = raw.split('\n')

  let inChaptersBlock = false
  const chapters: Chapter[] = []

  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed === 'CHAPTERS') {
      inChaptersBlock = true
      continue
    }
    if (!inChaptersBlock) continue
    if (
      trimmed === '' ||
      trimmed.startsWith('MENTIONED') ||
      trimmed.startsWith('FOLLOW') ||
      trimmed.startsWith('##')
    ) {
      if (chapters.length > 0) break
      continue
    }
    const match = CHAPTER_LINE.exec(trimmed)
    if (match) {
      chapters.push({ timestamp: normalizeTimestamp(match[1]), title: match[2].trim() })
    }
  }

  return chapters.length > 0 ? chapters : null
}
