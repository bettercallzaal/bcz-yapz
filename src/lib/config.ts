export const SITE_URL = 'https://bczyapz.com'

/** Where guests write to Zaal. Every page reads it from here. */
export const GUEST_EMAIL = 'zaalp99@gmail.com'

/** The Formspree form behind /guest (public, it is in the page). Empty: the form opens an email instead. */
export const GUEST_FORM_ID = ''

/**
 * The one share card for every page that has no image of its own. Pages put
 * this same URL in openGraph.images and twitter.images, so X and every other
 * platform show the same picture. The episode count is drawn into the picture:
 * when episodes go up, save the new picture under a new file name, because
 * chat apps keep the old picture for a link they have already seen.
 */
export const SITE_SHARE_IMAGE = {
  url: `${SITE_URL}/share/bcz-yapz-conversation.jpg`,
  width: 1200,
  height: 630,
  alt: 'Zaal and a guest laughing on a video call. BCZ YapZ, 35 episodes.',
} as const

export const BCZ_YAPZ_PAGE = {
  title: 'BCZ YapZ',
  tagline:
    'A video interview show. Zaal sits down with musicians, founders, artists and people with a story worth hearing.',
  about:
    "BCZ YapZ is a long-form interview show hosted by BetterCallZaal. Each episode is a conversation with a builder, founder, or organizer working on something worth understanding - web3 music distribution, decentralized governance, AI tooling, on-chain photography, Maine community infrastructure, and more. Episodes run about 20 to 50 minutes, recorded live and posted to YouTube. Transcripts are archived in the open so the full catalog stays searchable.",
  hostName: 'BetterCallZaal',
  hostFarcaster: 'https://farcaster.xyz/zaal',
  youtubeChannel: 'https://youtube.com/@bettercallzaal',
  fallbackPlaylistUrl: 'https://youtube.com/@bettercallzaal',
  /** Podcast apps. Paste the show's address once it is really there; until then nothing links to them. */
  listen: {
    spotify: '' as string,
    apple: '' as string,
  },
  follow: {
    farcaster: {
      handle: '@zaal',
      url: 'https://farcaster.xyz/zaal',
    },
    x: {
      handle: '@bettercallzaal',
      url: 'https://x.com/bettercallzaal',
    },
    youtube: {
      handle: '@bettercallzaal',
      url: 'https://youtube.com/@bettercallzaal',
    },
    zaoChannel: {
      handle: '/zao',
      url: 'https://farcaster.xyz/~/channel/zao',
    },
    zaoSite: {
      label: 'thezao.com',
      url: 'https://thezao.com',
    },
  },
} as const
