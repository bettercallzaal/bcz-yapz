export interface SearchEpisode {
  slug: string
  ep: string
  guest: string
  guestOrg?: string
  topics: string[]
  paragraphs: { startSec: number; anchor: string; text: string }[]
}
