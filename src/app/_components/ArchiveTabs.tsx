'use client'

import { useArchiveParam } from './useArchiveParam'
import { type KeyboardEvent, type ReactNode } from 'react'
import { ARCHIVE_TABS, type ArchiveTab } from '@/lib/archive'

type TabId = ArchiveTab['id']

interface ArchiveTabsProps {
  /** Content per tab. A tab shows as "Soon" unless it is ready and has a panel here. */
  panels: Partial<Record<TabId, ReactNode>>
}

export function ArchiveTabs({ panels }: ArchiveTabsProps) {
  const live = ARCHIVE_TABS.filter((t) => t.ready && panels[t.id] !== undefined)
  const [tabId, setActive] = useArchiveParam('tab')
  const active = live.find((tab) => tab.id === tabId)?.id ?? live[0]?.id

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const i = live.findIndex((t) => t.id === active)
    const step = e.key === 'ArrowRight' ? 1 : -1
    const next = live[(i + step + live.length) % live.length]
    setActive(next.id)
    document.getElementById(`archive-tab-${next.id}`)?.focus()
  }

  return (
    <section id="archive" className="bg-[#0a1628]">
      <div className="mx-auto max-w-4xl px-4 pt-12 sm:px-6 lg:px-0">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f5a623]">
          The archive
        </h2>
        <div
          role="tablist"
          aria-label="Archive"
          className="-mx-4 mt-3 flex flex-wrap gap-1 border-b border-white/10 px-4 sm:mx-0 sm:px-0"
        >
          {ARCHIVE_TABS.map((tab) =>
            live.some((t) => t.id === tab.id) ? (
              <button
                key={tab.id}
                id={`archive-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={active === tab.id}
                aria-controls={`archive-panel-${tab.id}`}
                tabIndex={active === tab.id ? 0 : -1}
                onClick={() => setActive(tab.id)}
                onKeyDown={onKeyDown}
                className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm transition ${
                  active === tab.id
                    ? 'border-[#f5a623] font-semibold text-white'
                    : 'border-transparent text-white/60 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ) : (
              <span
                key={tab.id}
                role="tab"
                aria-selected="false"
                aria-disabled="true"
                aria-label={`${tab.label}, coming soon`}
                className="-mb-px inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 border-transparent px-4 py-2.5 text-sm text-white/65"
              >
                {tab.label}
                <span className="rounded-full border border-white/15 px-1.5 py-px text-[10px] uppercase tracking-wider text-white/65">
                  Soon
                </span>
              </span>
            )
          )}
        </div>
      </div>
      {live.map((tab) => (
        <div
          key={tab.id}
          id={`archive-panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`archive-tab-${tab.id}`}
          hidden={active !== tab.id}
        >
          {panels[tab.id]}
        </div>
      ))}
    </section>
  )
}
