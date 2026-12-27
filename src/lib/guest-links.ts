export interface GuestLink {
  label: string
  url: string
}

const PROFILE_BASE: Record<string, string> = {
  farcaster: 'https://farcaster.xyz/',
  x: 'https://x.com/',
  twitch: 'https://twitch.tv/',
  instagram: 'https://instagram.com/',
}

const PLATFORM_NAME: Record<string, string> = {
  farcaster: 'Farcaster',
  x: 'X',
  twitch: 'Twitch',
  instagram: 'Instagram',
  audius: 'Audius',
  substack: 'Substack',
  paragraph: 'Paragraph',
  linkedin: 'LinkedIn',
}

const HANDLE = /^@?[\w.-]+$/
const DOMAIN = /^[\w-]+(\.[\w-]+)+(\/\S*)?$/

function webUrl(value: string): URL | null {
  const full = /^https?:\/\//i.test(value) ? value : DOMAIN.test(value) ? `https://${value}` : null
  if (!full) return null
  try {
    return new URL(full)
  } catch {
    return null
  }
}

const MAX_LABEL = 32

// The platform's name only when the address really is on that platform; otherwise the address itself.
function linkLabel(url: URL, platform?: string, name?: string): string {
  const host = url.hostname.replace(/^www\./, '')
  if (name && host.split('.').includes(platform!)) return name
  const full = `${host}${url.pathname.replace(/\/$/, '')}`
  return full.length <= MAX_LABEL ? full : host
}

function toLink(raw: string): GuestLink | null {
  const entry = raw.trim()
  const match = /^https?:/i.test(entry) ? null : entry.match(/^(\w+)\s*:\s*(.+)$/)
  const platform = match?.[1].toLowerCase()
  const value = match ? match[2].trim() : entry

  // A direct-message address is not a public profile, so it stays off the page.
  if (platform === 'telegram') return null

  const name = platform ? PLATFORM_NAME[platform] : undefined
  const base = platform ? PROFILE_BASE[platform] : undefined
  if (name && base && HANDLE.test(value)) {
    const handle = value.replace(/^@/, '')
    return { label: `${name} @${handle}`, url: `${base}${handle}` }
  }

  const url = webUrl(value)
  if (!url) return null
  return { label: linkLabel(url, platform, name), url: url.href }
}

/** Frontmatter guest_links as links. Entries that are not a handle or a web address are left out. */
export function guestLinks(entries: string[]): GuestLink[] {
  const byUrl = new Map<string, GuestLink>()
  for (const entry of entries) {
    const link = toLink(entry)
    if (link && !byUrl.has(link.url)) byUrl.set(link.url, link)
  }
  return [...byUrl.values()]
}
