import fs from 'node:fs'
import path from 'node:path'
import type { Episode } from './types'

/** Where the face is, for guests who do not sit in the middle when the picture is cut tall. */
export const FACE_AT: Record<string, string> = {
  '2025-12-11-daya-flix-fun': 'object-[22%_50%]',
  '2026-11-14-retrospect': 'object-[36%_50%]',
  '2026-11-17-krem-beats': 'object-[64%_50%]',
  '2026-12-15-paperhand': 'object-[94%_50%]',
}

const CALLS_DIR = path.join(process.cwd(), 'public/calls')

/**
 * The guest on the call, public/calls/<slug>.webp, for each episode that has one.
 * Add a file with the episode's slug and it is used; without one the cover shows.
 */
export function callStills(episodes: Episode[]): Record<string, string> {
  return Object.fromEntries(
    episodes
      .filter((ep) => fs.existsSync(path.join(CALLS_DIR, `${ep.slug}.webp`)))
      .map((ep) => [ep.slug, `/calls/${ep.slug}.webp`])
  )
}
