'use client'

import { useSyncExternalStore } from 'react'

function subscribe(update: () => void) {
  window.addEventListener('popstate', update)
  window.addEventListener('archivechange', update)
  return () => {
    window.removeEventListener('popstate', update)
    window.removeEventListener('archivechange', update)
  }
}

export function useArchiveParam(key: string) {
  const value = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(location.search).get(key) ?? '',
    () => ''
  )

  function setValue(next: string | null) {
    const url = new URL(location.href)
    if (next) url.searchParams.set(key, next)
    else url.searchParams.delete(key)
    if (key === 'tab') url.hash = 'archive'
    history.replaceState(null, '', url)
    window.dispatchEvent(new Event('archivechange'))
  }

  return [value, setValue] as const
}
