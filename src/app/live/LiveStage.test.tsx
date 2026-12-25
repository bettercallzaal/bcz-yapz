import { expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { LiveStage } from './LiveStage'

vi.mock('../_components/useHostname', () => ({ useHostname: () => '' }))

// What a phone keeps showing, because the Twitch player never loads there.
it('shows a labelled Twitch link and no status before the player reports one', () => {
  const html = renderToStaticMarkup(<LiveStage />)
  expect(html).not.toMatch(/unknown|Offline/i)
  expect(html).toMatch(
    /<a href="https:\/\/www\.twitch\.tv\/bettercallzaal"[^>]*>.*<span[^>]*>Watch BCZ YapZ on Twitch<\/span><\/a>/
  )
})
