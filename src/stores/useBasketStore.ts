import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { BasketItem, Product } from '../types/product'

interface BasketStore {
  items: BasketItem[]
  addToBasket: (product: Product, maxStock?: number) => void
  increaseQty: (id: number, maxStock?: number) => void
  decreaseQty: (id: number) => void
  removeFromBasket: (id: number) => void
  toggleSelect: (id: number) => void
  toggleSelectAll: (checked: boolean) => void
  clearBasket: () => void
  removeSelected: () => void
}

export const useBasketStore = create<BasketStore>()(
  persist(
    (set) => ({
      items: [],

      addToBasket: (product, maxStock) =>
        set((state) => {
          const limit = maxStock ?? product.stock
          if (limit <= 0) return state
          const existing = state.items.find((i) => i.id === product.id)
          if (existing) {
            if (existing.quantity >= limit) return state
            return {
              items: state.items.map((i) =>
                i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i,
              ),
            }
          }
          return {
            items: [...state.items, { ...product, quantity: 1, selected: true }],
          }
        }),

      increaseQty: (id, maxStock) =>
        set((state) => ({
          items: state.items.map((i) => {
            if (i.id !== id) return i
            const limit = maxStock ?? i.stock
            if (i.quantity >= limit) return i
            return { ...i, quantity: i.quantity + 1 }
          }),
        })),

      decreaseQty: (id) =>
        set((state) => {
          const existing = state.items.find((i) => i.id === id)
          if (!existing) return state
          if (existing.quantity > 1) {
            return {
              items: state.items.map((i) =>
                i.id === id ? { ...i, quantity: i.quantity - 1 } : i,
              ),
            }
          }
          return { items: state.items.filter((i) => i.id !== id) }
        }),

      removeFromBasket: (id) =>
        set((state) => ({ items: state.items.filter((i) => i.id !== id) })),

      toggleSelect: (id) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.id === id ? { ...i, selected: !i.selected } : i,
          ),
        })),

      toggleSelectAll: (checked) =>
        set((state) => ({
          items: state.items.map((i) => ({ ...i, selected: checked })),
        })),

      clearBasket: () => set({ items: [] }),

      removeSelected: () =>
        set((state) => ({ items: state.items.filter((i) => !i.selected) })),
    }),
    { name: 'react_market_basket' },
  ),
)