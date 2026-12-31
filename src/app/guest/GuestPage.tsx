'use client'

import { useEffect, useState, type CSSProperties, type FormEvent } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { BCZ_YAPZ_PAGE } from '@/lib/config'
import { GUEST_CONSENT, sendGuestSignup } from '@/lib/guest-form'
import { jakarta, plate } from '../_fonts'
import { WHAT_ITS_LIKE } from './what-its-like'
import s from './guest.module.css'

/** Zaal has not confirmed this one yet. Set it to false to take it off the page. */
const DEEP_DIVE = true

/**
 * Stills from the episodes, one per guest who takes the other seat.
 * `picture` is the number in the file name, public/guest/seat-N.webp. It is the
 * number the episode had when the still was made, and does not change.
 */
const SEATS = [
  { episode: 33, picture: 33, name: 'Tom', about: 'Jub Jub' },
  { episode: 27, picture: 26, name: 'Retrospect', about: 'Episode 27' },
  { episode: 1, picture: 1, name: 'Deepa', about: 'GrantOrb' },
  { episode: 29, picture: 28, name: 'Krem Beats', about: 'Episode 29' },
  { episode: 32, picture: 31, name: 'IMan Afrikah', about: 'SONGCHAINN' },
] as const
const YOUR_SEAT = SEATS.length

/** Word for word from the episode 32 transcript. */
const TRANSCRIPT = [
  ['04:09', 'He was just like, yo, dude, I just found this really cool place where'],
  ['04:13', "I know a person like you, you're going to have a blast. I'm like, all right,"],
  ['04:17', 'cool, point me in that direction. So, I started learning about the blockchain'],
] as const

export interface WallGuest {
  episode: number
  /** The number in the picture's file name, wall-N.webp. Not always the episode number. */
  picture: number
  name: string
  org?: string
  href: string
}

interface GuestPageProps {
  email: string
  /** Formspree form id. Empty: the form opens an email instead. */
  formId: string
  stats: ReadonlyArray<{ value: string; label: string }>
  wall: readonly WallGuest[]
  transcriptHref: string
  videoHref: string
}

/** The consent line goes in only when the guest really ticked it. */
function mailto(email: string, name: string, work: string, agreed: boolean) {
  const intro = name ? `I'm ${name} and I'd` : "I'd"
  const body = `Hi Zaal, ${intro} like to come on BCZ YapZ.\n\nWhat I do: ${work}\nWhere to find me online:\n${agreed ? `\n${GUEST_CONSENT}\n` : ''}`
  const subject = name ? `BCZ YapZ guest: ${name}` : 'BCZ YapZ guest'
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

function initials(name: string) {
  const words = name.split(/\s+/).slice(0, 2)
  return words.map((w) => [...w][0]).join('').toUpperCase()
}

/** Long names shrink so a word never breaks in the middle of the seat. */
function seatSize(name: string): CSSProperties | undefined {
  const longest = Math.max(...name.split(/\s+/).map((w) => w.length))
  return longest > 5 ? { fontSize: `min(${(128 / longest).toFixed(1)}cqw, 74px)` } : undefined
}

function useStill() {
  const [still, setStill] = useState(true)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setStill(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return still
}

function Arrow() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 10h12M11 5l5 5-5 5" />
    </svg>
  )
}

function OtherWays({ email }: { email: string }) {
  const { x, farcaster } = BCZ_YAPZ_PAGE.follow
  return (
    <p className={s.or}>
      {email}
      <br />
      Or message{' '}
      <a href={x.url} target="_blank" rel="noopener noreferrer">
        {x.handle}
      </a>{' '}
      on X,{' '}
      <a href={farcaster.url} target="_blank" rel="noopener noreferrer">
        {farcaster.handle}
      </a>{' '}
      on Farcaster
    </p>
  )
}

function WallRow({ guests, reverse }: { guests: readonly WallGuest[]; reverse?: boolean }) {
  // The row is laid out twice so it can loop; the copy is hidden from readers and the keyboard.
  return (
    <div className={`${s.row} ${reverse ? s.b : ''}`}>
      <div className={s.belt}>
        {[false, true].flatMap((copy) =>
          guests.map((g) => (
            <Link
              key={`${copy}-${g.episode}`}
              className={s.tile}
              href={g.href}
              prefetch={false}
              tabIndex={copy ? -1 : undefined}
              aria-hidden={copy || undefined}
            >
              <Image src={`/guest/wall-${g.picture}.webp`} alt="" width={592} height={324} loading="eager" />
              <span>
                <b>{g.name}</b>
                {g.org}
              </span>
              <i>EP {g.episode}</i>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}

export function GuestPage({ email, formId, stats, wall, transcriptHref, videoHref }: GuestPageProps) {
  const still = useStill()
  const [seat, setSeat] = useState(0)
  const [turning, setTurning] = useState(true)
  const [paused, setPaused] = useState(false)
  const [line, setLine] = useState(0)
  const [name, setName] = useState('')
  const [work, setWork] = useState('')
  const [contact, setContact] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [state, setState] = useState<'open' | 'sending' | 'sent' | 'failed'>('open')

  useEffect(() => {
    if (still || !turning) return
    const timer = setInterval(() => setSeat((n) => (n + 1) % (YOUR_SEAT + 1)), 2600)
    return () => clearInterval(timer)
  }, [still, turning])

  useEffect(() => {
    if (still) return
    const timer = setInterval(() => setLine((n) => (n + 1) % TRANSCRIPT.length), 3200)
    return () => clearInterval(timer)
  }, [still])

  function sit(n: number) {
    setTurning(false)
    setSeat(n)
  }

  // The seat and the show picture have room for 22 letters; the whole name is what gets sent.
  const you = name.trim().slice(0, 22).trim()
  const what = work.trim()
  const mail = mailto(email, name.trim(), what, agreed)
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!formId) {
      window.location.href = mail
      return
    }
    const trap = String(new FormData(e.currentTarget).get('_gotcha') ?? '')
    setState('sending')
    const sent = await sendGuestSignup(formId, { name: name.trim(), work: what, email: contact.trim(), trap })
    setState(sent ? 'sent' : 'failed')
  }

  const yours = seat === YOUR_SEAT
  const half = Math.ceil(wall.length / 2)

  return (
    <div className={`${jakarta.variable} ${plate.variable} ${s.root}`}>
      <div className={s.hero}>
        <div className={s.w}>
          <div className={s.txt0}>
            <h1>Come on the show.</h1>
            <p className={s.lead}>
              BCZ YapZ is a video interview show. You join Zaal on a video call and talk about your
              story and what you do. Episodes run about 20 to 50 minutes.
            </p>
            {state === 'sent' ? (
              <div className={s.sent} role="status">
                <b>Got it, {you}.</b>
                <p>Zaal has your details and will write to {contact.trim()}.</p>
              </div>
            ) : (
              <form id="come" onSubmit={submit}>
                <label>
                  Your name
                  <input
                    name="name"
                    value={name}
                    onFocus={() => sit(YOUR_SEAT)}
                    onChange={(e) => {
                      setName(e.target.value)
                      sit(YOUR_SEAT)
                    }}
                    autoComplete="name"
                    maxLength={60}
                    required
                    placeholder="Type it, take the seat"
                  />
                </label>
                <label>
                  What you do
                  <input
                    name="work"
                    value={work}
                    onChange={(e) => {
                      setWork(e.target.value)
                      sit(YOUR_SEAT)
                    }}
                    maxLength={200}
                    required
                    placeholder="Sing, run, farm, start things"
                  />
                </label>
                {formId ? (
                  <label className={s.wide}>
                    Your email
                    <input
                      name="email"
                      type="email"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      autoComplete="email"
                      maxLength={120}
                      required
                      placeholder="So Zaal can write back"
                    />
                  </label>
                ) : null}
                <label className={s.agree}>
                  <input
                    name="consent"
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    required
                  />
                  <span>{GUEST_CONSENT}</span>
                </label>
                <input name="_gotcha" className={s.trap} tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <button type="submit" className={s.btn} disabled={state === 'sending'}>
                  {state === 'sending' ? 'Sending' : formId ? 'Come on the show' : 'Email Zaal'} <Arrow />
                </button>
                {state === 'failed' ? (
                  <p className={s.failed} role="alert">
                    That did not send. Try again, or <a href={mail}>email Zaal</a>.
                  </p>
                ) : null}
              </form>
            )}
            <OtherWays email={email} />
          </div>

          <div className={s.call}>
            <div className={s.seats}>
              <div className={s.seat}>
                <Image src="/guest/seat-zaal.webp" alt="Zaal laughing on a video call" width={520} height={650} priority />
                <div className={s.tag}>
                  Zaal<small>Your host</small>
                </div>
              </div>
              <div className={s.seat}>
                {SEATS.map((g, i) => (
                  <Image
                    key={g.episode}
                    className={`${s.g} ${seat === i ? s.on : ''}`}
                    src={`/guest/seat-${g.picture}.webp`}
                    alt=""
                    width={520}
                    height={626}
                    loading="eager"
                  />
                ))}
                <div className={`${s.you} ${yours ? s.on : ''}`} aria-hidden="true">
                  <b style={seatSize(you)}>{you || 'You'}</b>
                </div>
                <div className={s.tag}>
                  {yours ? you || 'You' : SEATS[seat].name}
                  <small>{yours ? what || 'Next guest' : SEATS[seat].about}</small>
                </div>
              </div>
            </div>
            <div className={s.bar}>
              <span>{yours ? 'This seat is open' : 'Real calls from the show'}</span>
              <span className={s.dots}>
                {[...SEATS.map((g) => g.name), 'Your seat'].map((label, i) => (
                  <button
                    key={label}
                    type="button"
                    aria-label={label}
                    aria-pressed={seat === i}
                    onClick={() => sit(i)}
                  />
                ))}
              </span>
            </div>
          </div>
        </div>
      </div>

      <section className={s.like} aria-labelledby="like">
        <div className={s.w}>
          <div>
            <h2 id="like">What it&apos;s like.</h2>
            <Image src="/guest/laugh.webp" alt="Krem Beats and Zaal laughing on a call" width={1280} height={720} sizes="(max-width: 820px) 1px, 500px" loading="eager" />
          </div>
          <dl>
            {WHAT_ITS_LIKE.map(({ about, main, more }) => (
              <div key={about}>
                <dt>{about}</dt>
                <dd>
                  <b>{main}</b> {more}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className={s.nums}>
        <div className={s.w}>
          {stats.map((n) => (
            <div key={n.label}>
              <b>{n.value}</b>
              <span>{n.label}</span>
            </div>
          ))}
        </div>
      </div>

      <section className={`${s.wall} ${paused ? s.stop : ''}`}>
        <div className={`${s.w} ${s.head} ${s.two}`}>
          <h2>They took the seat.</h2>
          <p>
            Founders, musicians, artists and people starting their first thing. Tap anyone to open
            their episode.
          </p>
        </div>
        <WallRow guests={wall.slice(0, half)} />
        <WallRow guests={wall.slice(half)} reverse />
        <div className={`${s.w} ${s.after}`}>
          <Link href="/guests">See every guest</Link>
          <button type="button" className={s.pause} onClick={() => setPaused(!paused)}>
            {paused ? 'Play' : 'Pause'}
          </button>
        </div>
      </section>

      <section className={s.tight}>
        <div className={s.w}>
          <div className={s.head}>
            <h2>{DEEP_DIVE ? 'Two ways to do it.' : 'How it works.'}</h2>
          </div>
          <div className={s.ways}>
            <div className={s.way}>
              <Image src="/guest/talk.webp" alt="Zaal and Retrospect smiling on a video call" width={1280} height={720} />
              <div>
                <h3>A conversation</h3>
                <p>You and Zaal on a video call. What you do, how you got here and where it goes next.</p>
                <small>Retrospect, episode 27</small>
              </div>
            </div>
            {DEEP_DIVE ? (
              <div className={s.way}>
                <Image src="/guest/deep.webp" alt="Alaskan Magpie sharing a screen full of game boxes" width={1280} height={720} />
                <div>
                  <h3>A deep dive</h3>
                  <p>Share your screen and show your work live, with Zaal asking the questions along the way.</p>
                  <small>Alaskan Magpie, episode 25</small>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className={s.tight}>
        <div className={s.w}>
          <div className={s.head}>
            <h2>You leave with all of this.</h2>
          </div>
          <div className={s.get}>
            <div className={`${s.box} ${s.pic}`}>
              <h3>Your show picture</h3>
              <p>Your face and your name on the card that goes out with the episode.</p>
              <div className={s.show}>
                <Image src="/guest/show.webp" alt="The BCZ YapZ show picture with your name on it" width={1280} height={720} />
                <div className={s.cir}>{you ? initials(you) : 'You'}</div>
                <div className={s.pl}>{you || 'Your name'}</div>
              </div>
            </div>
            <div className={`${s.box} ${s.txt}`}>
              <h3>Every word, searchable</h3>
              <p>Your own page with the full transcript. Every timestamp jumps to that moment in the video.</p>
              <div className={s.tr}>
                {TRANSCRIPT.map(([time, words], i) => (
                  <p key={time} className={line === i ? s.on : undefined}>
                    <time>{time}</time>
                    <span>{words}</span>
                  </p>
                ))}
              </div>
              <Link className={s.lnk} href={transcriptHref}>
                Read IMan Afrikah, episode 32 <Arrow />
              </Link>
            </div>
            <div className={`${s.box} ${s.vid}`}>
              <div>
                <h3>The full video</h3>
                <p>On Zaal&apos;s YouTube channel, {BCZ_YAPZ_PAGE.follow.youtube.handle}, with one link to share.</p>
              </div>
              <a
                className={s.yt}
                href={videoHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Watch IMan Afrikah's episode on YouTube"
              >
                <Image src="/guest/video.webp" alt="" width={1280} height={720} />
                <i />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className={`${s.end} ${s.tight}`}>
        <div className={s.w}>
          <div>
            <h2>Got a story? Come and tell it.</h2>
            <a className={s.btn} href={formId ? '#come' : mail}>
              {formId ? 'Come on the show' : 'Email Zaal'} <Arrow />
            </a>
            <OtherWays email={email} />
          </div>
          <Image
              src="/covers/room.jpg"
              alt="BCZ YapZ, surrounded by guests from the show"
              width={1000}
              height={1000}
              sizes="(max-width: 900px) 100vw, 560px"
            />
        </div>
      </section>
    </div>
  )
}
