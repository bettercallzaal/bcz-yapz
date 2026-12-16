'use client'

import { useMemo } from 'react'
import { useHostname } from '../_components/useHostname'
import { Video } from '../live/Video'
import { parents, watch } from '../live/twitch'

const ignoreStatus = () => {}

export function LiveEmbed() {
  const host = useHostname()
  const hosts = useMemo(
    () => (host ? parents(host, Array.from(location.ancestorOrigins ?? [])) : []),
    [host]
  )
  return (
    <>
      <Video hosts={hosts} onStatus={ignoreStatus} />
      <a href={watch} className="mt-3 inline-block text-sm text-gold underline">
        Open on Twitch
      </a>
    </>
  )
}
