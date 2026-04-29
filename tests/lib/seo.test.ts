import { describe, it, expect } from 'vitest'
import {
  generateProductSchema,
  generateBreadcrumbSchema,
  generateOrganizationSchema,
  generateWebSiteSchema,
  generateFAQSchema,
  generateCollectionSchema,
} from '@/lib/seo'

describe('generateProductSchema', () => {
  const product = {
    title: 'Custom Poster Design',
    description: 'A premium print-on-demand poster design',
    price: 1999,
    slug: 'custom-poster-design',
    previewImageKey: 'https://example.com/image.png',
    averageRating: 4.5,
    reviewCount: 10,
    status: 'PUBLISHED',
  }

  it('returns correct schema type', () => {
    const schema = generateProductSchema(product)
    expect(schema['@context']).toBe('https://schema.org')
    expect(schema['@type']).toBe('Product')
  })

  it('sets product name and description', () => {
    const schema = generateProductSchema(product)
    expect(schema.name).toBe('Custom Poster Design')
    expect(schema.description).toBe('A premium print-on-demand poster design')
  })

  it('converts price from cents to dollars', () => {
    const schema = generateProductSchema(product)
    expect(schema.offers.price).toBe('19.99')
    expect(schema.offers.priceCurrency).toBe('USD')
  })

  it('sets InStock for PUBLISHED products', () => {
    const schema = generateProductSchema(product)
    expect(schema.offers.availability).toBe('https://schema.org/InStock')
  })

  it('sets OutOfStock for non-PUBLISHED products', () => {
    const schema = generateProductSchema({ ...product, status: 'DRAFT' })
    expect(schema.offers.availability).toBe('https://schema.org/OutOfStock')
  })

  it('includes aggregateRating when reviewCount > 0', () => {
    const schema = generateProductSchema(product)
    expect(schema.aggregateRating).toBeDefined()
    expect(schema.aggregateRating?.ratingValue).toBe('4.5')
    expect(schema.aggregateRating?.reviewCount).toBe(10)
  })

  it('omits aggregateRating when reviewCount is 0', () => {
    const schema = generateProductSchema({ ...product, reviewCount: 0 })
    expect(schema.aggregateRating).toBeUndefined()
  })
})

describe('generateBreadcrumbSchema', () => {
  it('creates breadcrumb list with correct positions', () => {
    const items = [
      { name: 'Home', url: 'https://zigzel.com' },
      { name: 'Shop', url: 'https://zigzel.com/shop' },
    ]
    const schema = generateBreadcrumbSchema(items)
    expect(schema['@type']).toBe('BreadcrumbList')
    expect(schema.itemListElement).toHaveLength(2)
    expect(schema.itemListElement[0].position).toBe(1)
    expect(schema.itemListElement[1].position).toBe(2)
  })
})

describe('generateOrganizationSchema', () => {
  it('returns Organization schema', () => {
    const schema = generateOrganizationSchema()
    expect(schema['@type']).toBe('Organization')
    expect(schema.name).toBe('Zigzel')
  })
})

describe('generateWebSiteSchema', () => {
  it('returns WebSite schema with search action', () => {
    const schema = generateWebSiteSchema()
    expect(schema['@type']).toBe('WebSite')
    expect(schema.name).toBe('Zigzel')
    expect(schema.potentialAction['@type']).toBe('SearchAction')
  })
})

describe('generateFAQSchema', () => {
  it('creates FAQ page schema', () => {
    const faqs = [
      { question: 'What is Zigzel?', answer: 'A marketplace.' },
      { question: 'How does it work?', answer: 'You buy stuff.' },
    ]
    const schema = generateFAQSchema(faqs)
    expect(schema['@type']).toBe('FAQPage')
    expect(schema.mainEntity).toHaveLength(2)
    expect(schema.mainEntity[0].name).toBe('What is Zigzel?')
    expect(schema.mainEntity[0].acceptedAnswer.text).toBe('A marketplace.')
  })
})

describe('generateCollectionSchema', () => {
  it('creates CollectionPage schema', () => {
    const schema = generateCollectionSchema('Worksheets', 'All worksheets', 'https://zigzel.com/shop/worksheets')
    expect(schema['@type']).toBe('CollectionPage')
    expect(schema.name).toBe('Worksheets')
    expect(schema.description).toBe('All worksheets')
    expect(schema.url).toBe('https://zigzel.com/shop/worksheets')
  })
})
