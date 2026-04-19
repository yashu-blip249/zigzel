import { describe, it, expect } from 'vitest'
import { sanitizeHtml, sanitizeSearchQuery, validateEmail, sanitizeFilename } from '@/lib/sanitize'

describe('sanitizeHtml', () => {
  it('strips HTML tags', () => {
    expect(sanitizeHtml('<p>Hello</p>')).toBe('Hello')
  })

  it('strips nested tags', () => {
    expect(sanitizeHtml('<div><strong>Bold</strong></div>')).toBe('Bold')
  })

  it('decodes &amp;', () => {
    expect(sanitizeHtml('Tom &amp; Jerry')).toBe('Tom & Jerry')
  })

  it('decodes &lt; and &gt;', () => {
    expect(sanitizeHtml('1 &lt; 2 &gt; 0')).toBe('1 < 2 > 0')
  })

  it('decodes &quot;', () => {
    expect(sanitizeHtml('&quot;hello&quot;')).toBe('"hello"')
  })

  it('decodes &#39;', () => {
    expect(sanitizeHtml("it&#39;s")).toBe("it's")
  })

  it('returns plain text unchanged', () => {
    expect(sanitizeHtml('hello world')).toBe('hello world')
  })
})

describe('sanitizeSearchQuery', () => {
  it('removes special characters', () => {
    expect(sanitizeSearchQuery('hello@world!')).toBe('helloworld')
  })

  it('preserves hyphens', () => {
    expect(sanitizeSearchQuery('self-help')).toBe('self-help')
  })

  it('trims whitespace', () => {
    expect(sanitizeSearchQuery('  hello  ')).toBe('hello')
  })

  it('limits length to 200 characters', () => {
    const long = 'a'.repeat(300)
    expect(sanitizeSearchQuery(long)).toHaveLength(200)
  })
})

describe('validateEmail', () => {
  it('accepts valid emails', () => {
    expect(validateEmail('user@example.com')).toBe(true)
    expect(validateEmail('test.user@domain.co')).toBe(true)
  })

  it('rejects invalid emails', () => {
    expect(validateEmail('not-an-email')).toBe(false)
    expect(validateEmail('@no-user.com')).toBe(false)
    expect(validateEmail('user@')).toBe(false)
    expect(validateEmail('')).toBe(false)
  })
})

describe('sanitizeFilename', () => {
  it('removes path traversal characters', () => {
    expect(sanitizeFilename('../../etc/passwd')).toBe('etcpasswd')
  })

  it('removes unsafe characters', () => {
    expect(sanitizeFilename('file:name?.txt')).toBe('filename.txt')
  })

  it('limits length to 255 characters', () => {
    const long = 'a'.repeat(300) + '.txt'
    expect(sanitizeFilename(long)).toHaveLength(255)
  })

  it('preserves valid filenames', () => {
    expect(sanitizeFilename('my-file.pdf')).toBe('my-file.pdf')
  })
})
