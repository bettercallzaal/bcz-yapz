import { describe, it, expect } from 'vitest'
import type { ReactElement } from 'react'
import JubjubPage, { metadata } from '../jubjub/page'

function collectText(node: unknown, out: string[] = []): string[] {
  if (typeof node === 'string') {
    out.push(node)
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
  it('uses /jubjub as the canonical and links the episode plus Jub Jub', async () => {
    expect(metadata.alternates).toMatchObject({ canonical: 'https://bczyapz.com/jubjub' })
    const tree = await JubjubPage()
    const hrefs = collectHrefs(tree)
    expect(collectText(tree).join(' ')).toContain('8 December 2026')
    expect(hrefs).toContain('/')
    expect(hrefs).toContain('/ep/2026-12-08-tom-jubjub')
    expect(hrefs).toContain('https://jubjubapp.com')
    expect(hrefs).toContain('https://x.com/jubjubapp')
  })
})
