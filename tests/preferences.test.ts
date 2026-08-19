import { describe, expect, it } from 'vitest'
import { normalizeExportFormat } from '../src/core/preferences'

describe('export format preference', () => {
  it('defaults to markdown when unset', () => {
    expect(normalizeExportFormat(undefined)).toBe('markdown')
  })
  it('accepts the three known formats', () => {
    expect(normalizeExportFormat('markdown')).toBe('markdown')
    expect(normalizeExportFormat('archive')).toBe('archive')
    expect(normalizeExportFormat('image')).toBe('image')
  })
  it('falls back to markdown for unknown values', () => {
    expect(normalizeExportFormat('html')).toBe('markdown')
    expect(normalizeExportFormat(42)).toBe('markdown')
  })
  it('migrates the legacy downloadImages boolean', () => {
    expect(normalizeExportFormat(undefined, true)).toBe('archive')
    expect(normalizeExportFormat(undefined, false)).toBe('markdown')
  })
  it('lets an explicit format win over legacy migration', () => {
    expect(normalizeExportFormat('image', true)).toBe('image')
    expect(normalizeExportFormat('markdown', true)).toBe('markdown')
  })
})
