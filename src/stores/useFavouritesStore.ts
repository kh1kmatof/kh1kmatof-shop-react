import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Product } from '../types/product'

interface FavouritesStore {
  items: Product[]
  toggleFavourite: (product: Product) => void
  isFavourite: (id: number) => boolean
  clearFavourites: () => void
}

export const useFavouritesStore = create<FavouritesStore>()(
  persist(
    (set, get) => ({
      items: [],

      toggleFavourite: (product) =>
        set((state) => {
          const exists = state.items.some((i) => i.id === product.id)
          if (exists) {
            return { items: state.items.filter((i) => i.id !== product.id) }
          }
          return { items: [...state.items, product] }
        }),

      isFavourite: (id) => get().items.some((i) => i.id === id),

      clearFavourites: () => set({ items: [] }),
    }),
    { name: 'react_market_favourites' },
  ),
)