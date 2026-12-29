'use client'

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { BCZ_YAPZ_PAGE } from '@/lib/config'
import { openGuestPage, type GuestPageData } from '@/lib/guest-seal'
import { WHAT_ITS_LIKE } from '../what-its-like'
import s from './own.module.css'

/** Opened in the guest's browser only. The key and the words never leave it. */
type Opened = GuestPageData | null | 'opening'

export function replyTo(email: string, name: string) {
  const body = `Hi Zaal,\n\nI saw the page you sent me about BCZ YapZ.\n\n\n\n${name}`
  return `mailto:${email}?subject=${encodeURIComponent(`BCZ YapZ: ${name}`)}&body=${encodeURIComponent(body)}`
}

/** The longest word fills the seat, and a long name steps down so the seat keeps its shape. */
export function nameSize(name: string): CSSProperties {
  const longest = Math.max(...name.split(/\s+/).map((word) => word.length))
  const most = name.length > 38 ? 10 : name.length > 22 ? 14 : 22
  return { fontSize: `${Math.min(148 / longest, most).toFixed(1)}cqw` }
}

/** Someone talking, drawn as sound. */
function Sound() {
  return (
    <div className={s.sound} aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  )
}

function Reply({ href }: { href: string }) {
  return (
    <a className={s.btn} href={href}>
      Reply to Zaal
      <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 10h12M11 5l5 5-5 5" />
      </svg>
    </a>
  )
}

/** The page once its words are open. Without them it is a plain invite to /guest. */
export function OwnPageView({ guest, email, children }: { guest: Opened; email: string; children?: ReactNode }) {
  const [topic, setTopic] = useState(0)
  const open = guest !== null && guest !== 'opening' ? guest : null
  const count = open?.topics.length ?? 0

  useEffect(() => {
    if (count < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => setTopic((n) => (n + 1) % count), 2800)
    return () => clearInterval(timer)
  }, [count])

  const mail = open ? replyTo(email, open.name) : ''
  const { x, farcaster } = BCZ_YAPZ_PAGE.follow

  return (
    <div className={s.root}>
      <section className={s.call} aria-label="The call">
        <div className={s.zaal}>
          <Image src="/guest/seat-zaal.webp" alt="Zaal laughing on a video call" width={520} height={650} priority sizes="(max-width: 767px) 100vw, 42vw" />
          <p className={s.tag}>
            Zaal<small>Hosts BCZ YapZ</small>
          </p>
        </div>
        <div className={s.seat} aria-busy={guest === 'opening'}>
          {guest === 'opening' ? null : (
            <div className={s.words}>
              <p>{open ? 'This seat is open for' : 'BCZ YapZ, a video interview show'}</p>
              {open ? <h1 style={nameSize(open.name)}>{open.name}</h1> : <h1 className={s.plain}>The other seat is open.</h1>}
              {open ? <p className={s.intro}>{open.intro}</p> : null}
            </div>
          )}
          <Sound />
        </div>
      </section>

      {/* Held back until we know, so nobody sees one page turn into another. */}
      <div className={guest === 'opening' ? s.wait : undefined}>
        <section className={s.ask}>
          <p>
            {open
              ? 'Zaal would like to talk with you on BCZ YapZ, a video interview show with musicians, founders, artists and people with a story worth hearing.'
              : 'Zaal sits down with musicians, founders, artists and people with a story worth hearing. See what it is like to be a guest.'}
          </p>
          {open ? (
            <Reply href={mail} />
          ) : (
            <Link className={s.btn} href="/guest">
              Come on the show
            </Link>
          )}
        </section>

        {open && count > 0 ? (
          <section className={s.topics} aria-labelledby="topics">
            <h2 id="topics">What you could talk about.</h2>
            <ul>
              {open.topics.map((words, i) => (
                <li key={words} className={topic === i ? s.on : undefined}>
                  {words}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {open ? (
          <>
            <section className={s.like} aria-labelledby="like">
              <h2 id="like">What it&apos;s like.</h2>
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
            </section>
            <div className={s.feel}>{children}</div>
            <section className={s.end}>
              <h2>{open.topics.length > 0 ? 'Like the sound of it?' : 'Want to talk?'}</h2>
              <Reply href={mail} />
              <p>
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
            </section>
          </>
        ) : null}
      </div>
      <noscript>
        <p className={s.off}>
          <Link href="/guest">See what it is like to be a guest on BCZ YapZ</Link>
        </p>
      </noscript>
    </div>
  )
}

export function OwnPage({ sealed, email, children }: { sealed: string; email: string; children: ReactNode }) {
  const [guest, setGuest] = useState<Opened>('opening')
  useEffect(() => {
    let current = true
    const open = () => {
      void openGuestPage(sealed, window.location.hash.slice(1)).then((data) => {
        if (current) setGuest(data)
      })
    }
    open()
    window.addEventListener('hashchange', open)
    return () => {
      current = false
      window.removeEventListener('hashchange', open)
    }
  }, [sealed])
  return (
    <OwnPageView guest={guest} email={email}>
      {children}
    </OwnPageView>
  )
}
