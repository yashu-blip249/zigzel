import { describe, it, expect, beforeEach, vi } from 'vitest'

// Mock zustand's persist middleware to be a passthrough
vi.mock('zustand/middleware', () => ({
  persist: (fn: any) => fn,
}))

import { useCartStore, type CartItem } from '@/lib/cart-store'

const mockItem: CartItem = {
  id: 'prod-1',
  type: 'product',
  title: 'Custom T-Shirt Design',
  price: 1999,
  slug: 'custom-tshirt-design',
  imageKey: 'image-1.png',
}

const mockItem2: CartItem = {
  id: 'prod-2',
  type: 'bundle',
  title: 'Designer Bundle',
  price: 4999,
  slug: 'designer-bundle',
  imageKey: 'image-2.png',
}

describe('cart store', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] })
  })

  it('starts with empty cart', () => {
    expect(useCartStore.getState().items).toEqual([])
  })

  it('addItem adds an item to the cart', () => {
    useCartStore.getState().addItem(mockItem)
    expect(useCartStore.getState().items).toHaveLength(1)
    expect(useCartStore.getState().items[0].id).toBe('prod-1')
  })

  it('addItem prevents duplicates', () => {
    useCartStore.getState().addItem(mockItem)
    useCartStore.getState().addItem(mockItem)
    expect(useCartStore.getState().items).toHaveLength(1)
  })

  it('addItem allows different items', () => {
    useCartStore.getState().addItem(mockItem)
    useCartStore.getState().addItem(mockItem2)
    expect(useCartStore.getState().items).toHaveLength(2)
  })

  it('removeItem removes an item by id', () => {
    useCartStore.getState().addItem(mockItem)
    useCartStore.getState().addItem(mockItem2)
    useCartStore.getState().removeItem('prod-1')
    expect(useCartStore.getState().items).toHaveLength(1)
    expect(useCartStore.getState().items[0].id).toBe('prod-2')
  })

  it('removeItem does nothing for non-existent id', () => {
    useCartStore.getState().addItem(mockItem)
    useCartStore.getState().removeItem('non-existent')
    expect(useCartStore.getState().items).toHaveLength(1)
  })

  it('clearCart removes all items', () => {
    useCartStore.getState().addItem(mockItem)
    useCartStore.getState().addItem(mockItem2)
    useCartStore.getState().clearCart()
    expect(useCartStore.getState().items).toEqual([])
  })

  it('getTotal returns sum of all item prices', () => {
    useCartStore.getState().addItem(mockItem)
    useCartStore.getState().addItem(mockItem2)
    expect(useCartStore.getState().getTotal()).toBe(6998)
  })

  it('getTotal returns 0 for empty cart', () => {
    expect(useCartStore.getState().getTotal()).toBe(0)
  })
})
