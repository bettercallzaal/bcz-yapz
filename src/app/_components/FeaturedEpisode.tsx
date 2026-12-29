import type { Chapter } from '@/lib/chapters'
import { BCZ_YAPZ_PAGE } from '@/lib/config'
import { SHOW_COVER } from '@/lib/covers'
import { playData } from '@/lib/play-data'
import type { Episode } from '@/lib/types'
import { ListenOn } from './ListenOn'
import { LatestPlayer } from './player/LatestPlayer'

interface FeaturedEpisodeProps {
  episode: Episode
  /** The whole catalog, for the link rule. */
  episodes: Episode[]
  chapters?: Chapter[] | null
}

/** The show and its newest episode, ready to play. */
export function FeaturedEpisode({ episode, episodes, chapters }: FeaturedEpisodeProps) {
  return (
    <LatestPlayer
      data={playData(episode, episodes, chapters ?? null)}
      cover={SHOW_COVER}
      title={BCZ_YAPZ_PAGE.title}
      tagline={BCZ_YAPZ_PAGE.tagline}
    >
      <div className="mt-6 max-md:hidden">
        <ListenOn />
      </div>
    </LatestPlayer>
  )
}
