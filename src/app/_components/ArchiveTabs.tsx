'use client'

import { Suspense, type KeyboardEvent, type ReactNode } from 'react'
import { ARCHIVE_TABS, type ArchiveTab } from '@/lib/archive'
import { ArchiveAddressWatcher, useArchiveParam } from './useArchiveParam'

type TabId = ArchiveTab['id']

interface ArchiveTabsProps {
  /** Content per tab. A tab shows as "Soon" unless it is ready and has a panel here. */
  panels: Partial<Record<TabId, ReactNode>>
  heading?: string
}

export function ArchiveTabs({ panels, heading = 'The archive' }: ArchiveTabsProps) {
  const live = ARCHIVE_TABS.filter((t) => t.ready && panels[t.id] !== undefined)
  const [tab, setTab] = useArchiveParam('tab')
  const first: TabId = live[0]?.id ?? 'yapz'
  const active = live.find((t) => t.id === tab)?.id ?? first

  function setActive(id: TabId) {
    setTab(id === first ? null : id)
  }

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const i = live.findIndex((t) => t.id === active)
    const step = e.key === 'ArrowRight' ? 1 : -1
    const next = live[(i + step + live.length) % live.length]
    setActive(next.id)
    document.getElementById(`archive-tab-${next.id}`)?.focus()
  }

  return (
    <section id="archive" className="bg-[#0a1628] text-white">
      <Suspense fallback={null}>
        <ArchiveAddressWatcher />
      </Suspense>
      <div className="mx-auto max-w-[1280px] px-5 pt-14 max-sm:pt-8 lg:pt-20">
        <h2 className="text-balance text-[clamp(38px,9.4vw,72px)] max-sm:text-[24px] sm:max-lg:text-[44px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-[0.98] tracking-[-0.05em]">{heading}</h2>
        <div
          role="tablist"
          aria-label="Archive"
          className="-mx-5 mt-5 flex gap-7 max-sm:gap-4 overflow-x-auto px-5 [scrollbar-width:none]"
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
                className="inline-flex min-h-[50px] shrink-0 items-center gap-2 whitespace-nowrap border-b-[3px] text-[19px] max-sm:text-[16px] font-bold tracking-[-0.015em] cursor-pointer border-transparent text-white/70 hover:text-white aria-selected:border-[#f5a623] aria-selected:text-white"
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
                className="inline-flex min-h-[50px] shrink-0 items-center gap-2 whitespace-nowrap border-b-[3px] text-[19px] max-sm:text-[16px] font-bold tracking-[-0.015em] border-transparent text-white/55"
              >
                {tab.label}
                <small className="text-[14px] font-medium">soon</small>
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
