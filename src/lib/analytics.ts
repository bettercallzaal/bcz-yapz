interface PageEvent {
  type: 'pageview' | 'event'
  url: string
}

/**
 * The analytics script sends the whole address, the part after # included.
 * On a guest's own page that part is the key to who the guest is, so those pages
 * are never counted, and every other address is sent without its # part.
 */
export function withoutSecrets<T extends PageEvent>(event: T): T | null {
  try {
    const url = new URL(event.url)
    if (/^\/guest\/./.test(url.pathname)) return null
    url.hash = ''
    return { ...event, url: url.href }
  } catch {
    return null
  }
}
