import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchSearchDocs } from '@/lib/search'
import { GET as legacyIndex } from '../search-index.json/route'
import { GET as currentIndex } from '../search-index-v2.json/route'

afterEach(() => { vi.unstubAllGlobals() })

describe('search index compatibility', () => {
  it('retains the flat route for cached clients and loads full text from v2', async () => {
    const legacy = await (await legacyIndex()).json()
    expect(legacy.docs[0]).toMatchObject({
      id: expect.any(String), anchor: expect.any(String), text: expect.any(String),
    })
    const request = vi.fn().mockResolvedValue(await currentIndex())
    vi.stubGlobal('fetch', request)
    const docs = await fetchSearchDocs()
    expect(request).toHaveBeenCalledExactlyOnceWith('/search-index-v2.json')
    expect(docs).toHaveLength(legacy.docs.length)
    expect(docs.map((doc) => doc.text.slice(0, 400))).toEqual(
      legacy.docs.map((doc: { text: string }) => doc.text)
    )
  })

  it.each([
    new Response(null, { status: 404 }),
    Response.json({ version: 3, docs: [] }),
    Response.json({ docs: [{ text: 'Cached flat response' }] }),
  ])('falls back to the flat index for incompatible responses %#', async (response) => {
    const doc = { id: 'guest#12-5', slug: 'guest', anchor: 't-12-2', text: 'Example' }
    const request = vi.fn().mockResolvedValueOnce(response)
      .mockResolvedValueOnce(Response.json({ docs: [doc] }))
    vi.stubGlobal('fetch', request)
    expect(await fetchSearchDocs()).toEqual([{ ...doc, id: 'guest#t-12-2' }])
    expect(request).toHaveBeenLastCalledWith('/search-index.json', { cache: 'no-store' })
  })

  it('rejects two incompatible payloads instead of reporting zero hits', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(Response.json({ version: 4 }))
      .mockResolvedValueOnce(Response.json({ docs: [{ paragraphs: [] }] })))
    await expect(fetchSearchDocs()).rejects.toThrow('Unsupported search index format')
  })
})
