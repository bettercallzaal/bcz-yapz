import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { ReactElement } from 'react'
import JubjubPage, { metadata } from '../jubjub/page'

function collectText(node: unknown, out: string[] = []): string[] {
  if (typeof node === 'string' || typeof node === 'number') {
    out.push(String(node))
    return out
  }
  if (!node || typeof node !== 'object') return out
  if (Array.isArray(node)) {
    for (const child of node) collectText(child, out)
    return out
  }
  const el = node as ReactElement<{ children?: unknown }>
  collectText(el.props?.children, out)
  return out
}

function collectHrefs(node: unknown, out: string[] = []): string[] {
  if (!node || typeof node !== 'object') return out
  if (Array.isArray(node)) {
    for (const child of node) collectHrefs(child, out)
    return out
  }
  const el = node as ReactElement<{ href?: string; children?: unknown }>
  if (typeof el.props?.href === 'string') out.push(el.props.href)
  collectHrefs(el.props?.children, out)
  return out
}

describe('jubjub page', () => {
  it('stays a development collaboration page with the episode and public sources', async () => {
    expect(metadata.alternates).toMatchObject({ canonical: 'https://bczyapz.com/jubjub' })
    const tree = await JubjubPage()
    const html = renderToStaticMarkup(tree as ReactElement)
    const text = collectText(tree).join(' ')
    const hrefs = collectHrefs(tree)

    expect(text).toContain('In development')
    expect(text).toContain('This collaboration is in development')
    expect(text).toContain('not a signed partnership')
    expect(text).toContain('Tom McCarthy')
    expect(html).toContain('8 December 2026')
    expect(html).toContain('Tom McCarthy')
    expect(html).toContain('In development')
    expect(html).toContain('fI0S1-zAmBw')
    expect(html).toContain('hqdefault.jpg')
    expect(text).toContain('Pending')
    expect(text).toContain('Proposed')
    expect(text).toContain('Completed')
    expect(text).toContain('DJ ZAO')
    expect(text).toContain('Sparkz')
    expect(text.toLowerCase()).not.toContain('guaranteed')
    expect(text).not.toContain('97/3')
    expect(text).not.toContain('Anthropic')

    expect(hrefs).toContain('/')
    expect(hrefs).toContain('/ep/2026-12-08-tom-jubjub')
    expect(hrefs).toContain('https://jubjubapp.com')
    expect(hrefs).toContain('https://jubjubapp.com/developers')
    expect(hrefs).toContain('https://github.com/JubJub-app/jubjub-sdk')
    expect(hrefs).toContain('https://x.com/jubjubapp')
    expect(hrefs).toContain('https://www.youtube.com/watch?v=fI0S1-zAmBw')
    expect(hrefs).toContain('https://dj.thezao.com')
    expect(hrefs).toContain('https://trysparkz.com')
  })
})
