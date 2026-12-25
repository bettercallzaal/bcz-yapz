// ZABAL Gamez recordings on The ZAO's YouTube (Zaal, 25 Dec 2026: "We should add zabal gamez to
// bcz yapz"). Dates, names and titles come from https://zabalgamez.com/recordings/index.json, and
// every video was checked on YouTube on ZABAL_CHECKED_ON. That page also lists recordings with
// no video; they are left out here and the tab links to the full list.

export const ZABAL_CHECKED_ON = '2026-12-25'
export const ZABAL_RECORDINGS_URL = 'https://zabalgamez.com/recordings'

export interface ZabalRecording {
  date: string
  /** Left out when the title already names them. */
  guest?: string
  title: string
  url: string
}

// Newest first.
export const ZABAL_RECORDINGS: readonly ZabalRecording[] = [
  {
    date: '2026-06-30',
    title: 'Ceci from Unlock Protocol',
    url: 'https://www.youtube.com/watch?v=91nwS2212nA',
  },
  {
    date: '2026-06-30',
    title: 'Duo Do',
    url: 'https://www.youtube.com/watch?v=iI4gdfDOLno',
  },
  {
    date: '2026-06-30',
    title: 'Adrienne from GM Farcaster',
    url: 'https://www.youtube.com/watch?v=t0LntX592vQ',
  },
  {
    date: '2026-06-28',
    title: 'Matt Lee from Tortoise',
    url: 'https://www.youtube.com/watch?v=kbUZIRBM2Gw',
  },
  {
    date: '2026-06-28',
    title: 'AZKAL from FlowStage',
    url: 'https://www.youtube.com/watch?v=U_Eubs-2_Yo',
  },
  {
    date: '2026-06-27',
    title: 'James from Mental Wealth Academy',
    url: 'https://www.youtube.com/watch?v=PghbLCx38t8',
  },
  {
    date: '2026-06-25',
    title: 'Teresa Marrin Nakra from Stevens University',
    url: 'https://www.youtube.com/watch?v=p8ctV40HsyM',
  },
  {
    date: '2026-06-23',
    title: 'topocount from Neynar',
    url: 'https://www.youtube.com/watch?v=lv70ErBQopY',
  },
  {
    date: '2026-06-23',
    title: 'Dylan Yarter from BizarreBeasts',
    url: 'https://www.youtube.com/watch?v=i_OX-nSnwkA',
  },
  {
    date: '2026-06-23',
    title: 'Saltorious from Bankr',
    url: 'https://www.youtube.com/watch?v=YmRfDeJyl0M',
  },
  {
    date: '2026-06-21',
    title: 'Meta Mu from Rose City Web3',
    url: 'https://www.youtube.com/watch?v=0uLWSIME47U',
  },
  {
    date: '2026-06-20',
    title: 'Ali Tiknazoglu',
    url: 'https://www.youtube.com/watch?v=C-va-jfaO1U',
  },
  {
    date: '2026-06-20',
    title: 'Dan Singjoy from Eden Fractal',
    url: 'https://www.youtube.com/watch?v=drT2zp_V-tc',
  },
  {
    date: '2026-06-16',
    title: 'diviflyy from Empire Builder',
    url: 'https://www.youtube.com/watch?v=P4ypb4jvpog',
  },
  {
    date: '2026-06-15',
    title: 'Chris Dolinsky from Vini App',
    url: 'https://www.youtube.com/watch?v=MHIiIvltLh4',
  },
  {
    date: '2026-06-15',
    guest: 'Kenny',
    title: 'POIDH: the open bounty protocol',
    url: 'https://www.youtube.com/watch?v=EdfMN-lRI4E',
  },
  {
    date: '2026-06-14',
    guest: 'Aziz (MotoMoto)',
    title: 'Non-Dev to Shipped: building Baraza Protocol with AI tools',
    url: 'https://www.youtube.com/watch?v=MAzecp9zVWA',
  },
  {
    date: '2026-06-13',
    guest: 'Hurricane Ike',
    title: 'Earn from music battles, not streams: WaveWarZ',
    url: 'https://www.youtube.com/watch?v=2GLRrILYoo4',
  },
  {
    date: '2026-06-12',
    guest: 'Adam Miller',
    title: 'MIDAO + Beta Briefing: legal entities for DAOs and AI agents',
    url: 'https://www.youtube.com/watch?v=-Fzy0b3RCDQ',
  },
  {
    date: '2026-06-12',
    guest: 'Cassie',
    title: 'The Farcaster protocol, ins and outs',
    url: 'https://www.youtube.com/watch?v=FZxzc2ieT4w',
  },
  {
    date: '2026-06-10',
    guest: 'Will T of Web3',
    title: 'Building KFMEDIA',
    url: 'https://www.youtube.com/watch?v=pvH7ONG1yFU',
  },
  {
    date: '2026-06-09',
    guest: 'Joseph Goats',
    title: 'Owning your music as an independent artist',
    url: 'https://www.youtube.com/watch?v=xZyrEeKQEz0',
  },
  {
    date: '2026-06-08',
    guest: 'Chris (chriscocreated)',
    title: 'Building Sopha, and why curation is needed',
    url: 'https://www.youtube.com/watch?v=Z9yAFxUVW-g',
  },
  {
    date: '2026-06-02',
    guest: 'Ohnahji',
    title: 'Starting and growing your own livestream',
    url: 'https://www.youtube.com/watch?v=VsSLEF8O9yI',
  },
  {
    date: '2026-06-01',
    guest: 'Joshua.eth and Plat0x',
    title: 'Bonfire and the ZABAL Bonfire bot',
    url: 'https://www.youtube.com/watch?v=3jKfYdOYxSw',
  },
  {
    date: '2026-06-01',
    guest: 'yerbearserker',
    title: 'Empire Builder Part 2: Building a Tokenless Empire Live',
    url: 'https://www.youtube.com/watch?v=RXYTCHRh_rY',
  },
  {
    date: '2026-06-01',
    guest: 'yerbearserker',
    title: 'Empire Builder V3',
    url: 'https://www.youtube.com/watch?v=Ej7Wm-v6WXo',
  },
  {
    date: '2026-06-01',
    guest: 'Zaal',
    title: 'ZAO Fractal Weekly Introduction Presentation',
    url: 'https://www.youtube.com/watch?v=N6tgsuBOXBU',
  },
]
