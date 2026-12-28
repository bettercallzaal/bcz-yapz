import fs from 'node:fs'
import path from 'node:path'

/**
 * The cover set, in public/covers. Each has its own place:
 * SHOW_COVER is the show (Home, Subscribe, the feed). NAME_COVER is for small
 * things. ROOM_COVER is for pages about the people. To swap one, replace the file.
 */
export const SHOW_COVER = '/covers/show.jpg'
/** 3000 by 3000, the size podcast apps ask for. */
export const SHOW_COVER_LARGE = '/covers/show-3000.jpg'
export const NAME_COVER = '/covers/name.jpg'
export const ROOM_COVER = '/covers/room.jpg'

const PUBLIC = path.join(process.cwd(), 'public')
const have = (file: string) => (fs.existsSync(path.join(PUBLIC, file)) ? file : null)

/** An episode's own square cover, public/covers/<slug>.jpg, when it has one. */
export function episodeCover(slug: string): string | null {
  return have(`/covers/${slug}.jpg`)
}

/** The wide one, public/covers/wide/<slug>.jpg, 1280 by 720, for when the episode is shared. */
export function wideCover(slug: string): string | null {
  return have(`/covers/wide/${slug}.jpg`)
}
