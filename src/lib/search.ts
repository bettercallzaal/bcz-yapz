export interface SearchEpisode {
  slug: string
  ep: string
  guest: string
  guestOrg?: string
  topics: string[]
  paragraphs: { startSec: number; anchor: string; text: string }[]
}

export const SEARCH_VERSION = 2

export type SearchDoc = Omit<SearchEpisode, 'paragraphs'> & SearchEpisode['paragraphs'][number] & {
  id: string
}

function withAnchor(doc: Omit<SearchDoc, 'id'>): SearchDoc {
  return { ...doc, id: doc.slug + '#' + doc.anchor }
}

export async function fetchSearchDocs(): Promise<SearchDoc[]> {
  const response = await fetch('/search-index-v2.json')
  if (response.ok) {
    const { version, docs } = await response.json()
    if (version === SEARCH_VERSION && Array.isArray(docs)) {
      return (docs as SearchEpisode[]).flatMap(({ paragraphs, ...episode }) =>
        paragraphs.map((paragraph) => withAnchor({ ...episode, ...paragraph }))
      )
    }
  } else if (response.status !== 404) {
    throw new Error('Search index unavailable')
  }

  // A rolling deployment can still serve the old app or an incompatible cache entry.
  const legacy = await fetch('/search-index.json', { cache: 'no-store' })
  if (!legacy.ok) throw new Error('Legacy search index unavailable')
  const { docs } = await legacy.json()
  if (!Array.isArray(docs) || !docs.every((doc) =>
    typeof doc?.text === 'string' && typeof doc.slug === 'string' && typeof doc.anchor === 'string'
  )) throw new Error('Unsupported search index format')

  // Legacy IDs contain an array offset, not a transcript anchor.
  return docs.map(withAnchor)
}
