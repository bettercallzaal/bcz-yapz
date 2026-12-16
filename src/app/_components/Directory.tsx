'use client'

import { useState, type ReactNode } from 'react'

interface DirectoryProps {
  label: string
  className: string
  entries: { keywords: string; card: ReactNode }[]
}

export function Directory({ label, className, entries }: DirectoryProps) {
  const [query, setQuery] = useState('')
  const term = query.trim().toLowerCase()
  const matches = entries.filter(({ keywords }) => keywords.toLowerCase().includes(term))

  return (
    <>
      <label className="mt-6 block max-w-md text-sm font-semibold">
        {label}
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
          className="mt-2 block w-full rounded-lg border border-white/25 bg-white/5 px-3 py-2" />
      </label>
      <p role="status" className="mt-2 text-sm text-white/75">
        {matches.length ? `Showing ${matches.length} of ${entries.length}` : 'No matches. Try a different spelling.'}
      </p>
      <ul className={className}>{matches.map(({ card }) => card)}</ul>
    </>
  )
}
