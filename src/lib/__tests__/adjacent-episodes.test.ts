import { expect, it } from 'vitest'
import { adjacentEpisodes } from '../episode-path'
import type { Episode } from '../types'

const ep = (episode?: number) => ({ slug: `ep-${episode}`, frontmatter: { episode } }) as Episode

it('steps over gaps, ignores list order and unnumbered episodes', () => {
  const [one, four, two, none] = [ep(1), ep(4), ep(2), ep()]
  const all = [four, none, one, two]
  expect(adjacentEpisodes(all, two)).toEqual({ previous: one, next: four })
  expect(adjacentEpisodes(all, one)).toEqual({ previous: undefined, next: two })
  expect(adjacentEpisodes(all, four)).toEqual({ previous: two, next: undefined })
  expect(adjacentEpisodes(all, none)).toEqual({ previous: undefined, next: undefined })
})
