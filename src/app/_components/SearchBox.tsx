'use client'

import type { SearchEpisode } from '@/lib/search'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import FlexSearchModule from 'flexsearch'

const FlexSearch = FlexSearchModule as unknown as {
  Document: new (opts: object) => FlexSearchDoc
}

interface FlexSearchDoc {
  add(doc: SearchDoc): void
  search(
    query: string,
    opts?: { limit?: number }
  ): Array<{ field: string; result: string[] }>
}

type SearchDoc = Omit<SearchEpisode, 'paragraphs'> & SearchEpisode['paragraphs'][number] & {
  id: string
}

async function loadIndex() {
  const res = await fetch('/search-index.json')
  if (!res.ok) throw new Error('Search index unavailable')
  const { docs }: { docs: SearchEpisode[] } = await res.json()
  const index = new FlexSearch.Document({
    document: { id: 'id', index: ['text', 'guest', 'guestOrg', 'topics', 'ep'] },
    tokenize: 'forward',
  })
  const byId = new Map<string, SearchDoc>()
  for (const { paragraphs, ...episode } of docs) {
    for (const paragraph of paragraphs) {
      const id = `${episode.slug}#${paragraph.anchor}`
      const doc = { id, ...episode, ...paragraph }
      index.add(doc)
      byId.set(id, doc)
    }
  }
  return { index, byId }
}

function formatTimestamp(sec: number): string {
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}

function highlight(text: string, query: string): string {
  if (!query) return text
  const lower = text.toLowerCase()
  const q = query.toLowerCase()
  const idx = lower.indexOf(q)
  if (idx === -1) {
    return text.length > 220 ? `${text.slice(0, 220)}...` : text
  }
  const start = Math.max(0, idx - 60)
  const end = Math.min(text.length, idx + Math.min(q.length + 140, 334))
  const prefix = start > 0 ? '...' : ''
  const suffix = end < text.length ? '...' : ''
  return prefix + text.slice(start, end) + suffix
}

export function SearchBox() {
  const [query, setQuery] = useState('')
  const [data, setData] = useState<Awaited<ReturnType<typeof loadIndex>>>()
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const [open, setOpen] = useState(false)

  async function prepare() {
    if (status === 'loading' || status === 'ready') return
    setStatus('loading')
    try {
      setData(await loadIndex())
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }

  const results = useMemo(() => {
    if (!data || !query.trim()) return []
    const hits = data.index.search(query.trim(), { limit: 8 })
    const ids = new Set(hits.flatMap((hit) => hit.result))
    return [...ids].slice(0, 12).map((id) => data.byId.get(id)!)
  }, [data, query])

  const message = status === 'error' ? 'Transcripts could not load.'
    : status === 'loading' ? 'Loading transcripts...'
    : !query.trim() ? ''
    : results.length ? `Showing ${results.length} transcript results.` : 'No matches.'

  return (
    <div className="relative min-w-0"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          document.getElementById('search')?.focus()
          setOpen(false)
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <label htmlFor="search" className="mb-2 block text-sm font-semibold">
        Search all available transcripts
      </label>
      <input
        id="search"
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
          if (status === 'idle') prepare()
        }}
        onFocus={() => {
          prepare()
          setOpen(true)
        }}
        onClick={() => setOpen(true)}
        placeholder="Find a word or phrase"
        className="w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/65"
      />
      <span className="sr-only" role="status">{open && message}</span>
      {open && (query.trim() || status === 'error') ? (
        <div className="absolute inset-x-0 top-full z-20 mt-2 max-h-96 overflow-y-auto rounded-md border border-white/20 bg-[#0d1b2a] shadow-lg">
          <p className="px-3 py-2 text-xs text-white/70">
            {message}
            {status === 'error' && (
              <button className="ml-2 text-gold underline" type="button" onClick={prepare}>Retry</button>
            )}
          </p>
          {results.length > 0 && (
            <ul className="divide-y divide-white/5">
              {results.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/ep/${r.id}`}
                    onClick={() => setOpen(false)}
                    className="block px-3 py-2 text-sm transition hover:bg-white/5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-white/60">
                      <span className="font-semibold text-[#f5a623]">
                        {r.ep} - {r.guest}
                        {r.guestOrg ? ` (${r.guestOrg})` : ''}
                      </span>
                      <span className="font-mono">{formatTimestamp(r.startSec)}</span>
                    </div>
                    <p className="mt-1 text-white/80">
                      {highlight(r.text, query)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  )
}
