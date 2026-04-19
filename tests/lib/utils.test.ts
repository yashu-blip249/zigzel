import { describe, it, expect } from 'vitest'
import { cn, formatPrice, formatNumber, formatDate, slugify, generateCode, absoluteUrl, truncate } from '@/lib/utils'

describe('cn', () => {
  it('merges class names', () => {
    expect(cn('px-2', 'py-1')).toBe('px-2 py-1')
  })

  it('handles conditional classes', () => {
    expect(cn('px-2', false && 'hidden', 'py-1')).toBe('px-2 py-1')
  })

  it('deduplicates tailwind conflicts', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4')
  })
})

describe('formatPrice', () => {
  it('formats cents to USD currency string', () => {
    expect(formatPrice(1999)).toBe('$19.99')
  })

  it('formats zero', () => {
    expect(formatPrice(0)).toBe('$0.00')
  })

  it('formats large amounts', () => {
    expect(formatPrice(100000)).toBe('$1,000.00')
  })
})

describe('formatNumber', () => {
  it('formats numbers with commas', () => {
    expect(formatNumber(1000)).toBe('1,000')
    expect(formatNumber(1234567)).toBe('1,234,567')
  })

  it('handles small numbers', () => {
    expect(formatNumber(42)).toBe('42')
  })
})

describe('formatDate', () => {
  it('formats a Date object', () => {
    const result = formatDate(new Date('2025-01-15'))
    expect(result).toContain('Jan')
    expect(result).toContain('2025')
  })

  it('formats a date string', () => {
    const result = formatDate('2025-06-01')
    expect(result).toContain('2025')
  })
})

describe('slugify', () => {
  it('converts text to a URL slug', () => {
    expect(slugify('Hello World')).toBe('hello-world')
  })

  it('removes special characters', () => {
    expect(slugify('Hello & World!')).toBe('hello-world')
  })

  it('trims leading and trailing dashes', () => {
    expect(slugify('--hello--')).toBe('hello')
  })
})

describe('generateCode', () => {
  it('generates a code of default length 8', () => {
    const code = generateCode()
    expect(code).toHaveLength(8)
  })

  it('generates a code of custom length', () => {
    const code = generateCode(12)
    expect(code).toHaveLength(12)
  })

  it('only contains allowed characters', () => {
    const code = generateCode(100)
    expect(code).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]+$/)
  })
})

describe('absoluteUrl', () => {
  it('prepends base URL to path', () => {
    const result = absoluteUrl('/shop')
    expect(result).toContain('/shop')
    expect(result).toMatch(/^https?:\/\//)
  })
})

describe('truncate', () => {
  it('returns original string if shorter than limit', () => {
    expect(truncate('hello', 10)).toBe('hello')
  })

  it('truncates and adds ellipsis', () => {
    expect(truncate('hello world', 5)).toBe('hello...')
  })

  it('handles exact length', () => {
    expect(truncate('hello', 5)).toBe('hello')
  })
})
