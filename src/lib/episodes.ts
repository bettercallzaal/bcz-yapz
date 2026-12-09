import { episodeMinutes } from './duration'
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { EpisodeFrontmatterSchema, type Episode } from './types'

const TRANSCRIPTS_DIR = path.join(process.cwd(), 'content/transcripts')

function slugFromFilename(filename: string): string {
  return filename.replace(/\.md$/, '')
}

/** Shown for any episode without its own thumbnail_override. File: public/thumbnails/default.jpg. */
export const DEFAULT_THUMBNAIL = '/thumbnails/default.jpg'

export function buildThumbnailUrl(override: string | null | undefined): string {
  return override || DEFAULT_THUMBNAIL
}

function pickDisplayDate(
  published: string | undefined,
  date: string | null | undefined
): string | null {
  if (published) return published
  if (date) return date
  return null
}

type Sortable = Pick<Episode, 'slug' | 'displayDate'> & {
  frontmatter: Pick<Episode['frontmatter'], 'episode'>
}

/**
 * Newest first. Same date (two episodes recorded the same day): higher
 * episode number first, then slug, so the order never depends on file order.
 */
export function compareEpisodes(a: Sortable, b: Sortable): number {
  const aDate = a.displayDate ?? ''
  const bDate = b.displayDate ?? ''
  return (
    bDate.localeCompare(aDate) ||
    (b.frontmatter.episode ?? 0) - (a.frontmatter.episode ?? 0) ||
    a.slug.localeCompare(b.slug)
  )
}

export async function getAllEpisodes(): Promise<Episode[]> {
  if (!fs.existsSync(TRANSCRIPTS_DIR)) return []

  const filenames = fs
    .readdirSync(TRANSCRIPTS_DIR)
    .filter((name) => name.endsWith('.md'))

  const episodes: Episode[] = []

  for (const filename of filenames) {
    const filepath = path.join(TRANSCRIPTS_DIR, filename)
    const raw = fs.readFileSync(filepath, 'utf-8')
    const parsed = matter(raw)

    const result = EpisodeFrontmatterSchema.safeParse(parsed.data)
    if (!result.success) {
      console.warn(
        `[bcz-yapz] skipping ${filename}: frontmatter invalid`,
        result.error.flatten()
      )
      continue
    }

    const frontmatter = result.data
    const slug = slugFromFilename(filename)

    episodes.push({
      slug,
      frontmatter,
      hasYoutube: Boolean(frontmatter.youtube_url),
      displayDate: pickDisplayDate(frontmatter.published, frontmatter.date),
      thumbnailUrl: buildThumbnailUrl(frontmatter.thumbnail_override),
      durationMin: episodeMinutes(frontmatter.duration_min, parsed.content),
    })
  }

  episodes.sort(compareEpisodes)

  return episodes
}
