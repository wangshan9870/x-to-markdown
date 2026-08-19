import { describe, expect, it } from 'vitest'
import { decodeEntities, htmlToPlainText } from '../src/core/text'

describe('html to plain text', () => {
  it('strips tags and keeps paragraph breaks', () => {
    expect(htmlToPlainText('<p>第一段</p><p>第二段</p>')).toBe('第一段\n第二段')
  })
  it('turns <br> into newlines', () => {
    expect(htmlToPlainText('第一行<br>第二行')).toBe('第一行\n第二行')
  })
  it('decodes entities', () => {
    expect(htmlToPlainText('a &amp; b &lt;tag&gt; c')).toBe('a & b <tag> c')
    expect(decodeEntities('&#x1F600;')).toBe('😀')
    expect(decodeEntities('&#65;')).toBe('A')
  })
  it('collapses excessive blank lines and trims', () => {
    expect(htmlToPlainText('<p>a</p>\n\n\n\n<p>b</p>')).toBe('a\n\nb')
    expect(htmlToPlainText('  <p>  hi  </p>  ')).toBe('hi')
  })
  it('handles empty and media-only posts', () => {
    expect(htmlToPlainText('')).toBe('')
    expect(htmlToPlainText('<p>仅媒体</p>')).toBe('仅媒体')
  })
})
