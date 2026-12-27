'use client'

import { useRef, type ReactNode } from 'react'

/** The rest of the site on a phone. It closes itself when a link is tapped, or on Escape. */
export function PhoneMenu({ children }: { children: ReactNode }) {
  const menu = useRef<HTMLDetailsElement>(null)

  function close() {
    if (menu.current) menu.current.open = false
  }

  return (
    <details
      ref={menu}
      className="group sm:hidden"
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        close()
        menu.current?.querySelector('summary')?.focus()
      }}
    >
      <summary className="-mr-2.5 flex h-12 cursor-pointer list-none items-center gap-2 px-2.5 [&::-webkit-details-marker]:hidden">
        Menu
        <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path className="group-open:hidden" d="M3 6h14M3 10h14M3 14h14" />
          <path className="hidden group-open:block" d="M5 5l10 10M15 5L5 15" />
        </svg>
      </summary>
      <div
        className="absolute inset-x-0 top-full grid grid-cols-2 gap-x-6 border-b border-white/15 bg-[#0a1628] px-5 pb-3 shadow-2xl"
        onClick={close}
      >
        {children}
      </div>
    </details>
  )
}
