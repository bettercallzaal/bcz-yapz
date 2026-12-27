'use client'

import { useState, type ReactNode } from 'react'

interface DirectoryProps {
  label: string
  className: string
  /** Each card is an <li> with its own key. */
  entries: { keywords: string; card: ReactNode }[]
}

export function Directory({ label, className, entries }: DirectoryProps) {
  const [query, setQuery] = useState('')
  const term = query.trim().toLowerCase()
  const matches = entries.filter(({ keywords }) => keywords.toLowerCase().includes(term))

  return (
    <>
      <label className="mt-8 max-sm:mt-5 block max-w-md text-[17px] max-sm:text-[16px] font-bold">
        {label}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mt-2 block h-14 w-full rounded-xl border border-white/15 bg-[#16243a] px-[18px] text-base font-medium text-white focus:border-[#f5a623] focus:outline-none"
        />
      </label>
      <p role="status" className="mt-3 text-[15px] text-white/70">
        {matches.length > 0
          ? `Showing ${matches.length} of ${entries.length}`
          : 'No matches. Try a different spelling.'}
      </p>
      <ul className={className}>{matches.map(({ card }) => card)}</ul>
    </>
  )
}
