import { create } from 'zustand'
import type { Category, Product } from '../types/product'

interface ProductsStore {
  products: Product[]
  categories: Category[]
  categoryProducts: Product[]
  currentProduct: Product | null
  loading: boolean
  productLoading: boolean
  error: string | null
  fetchProducts: () => Promise<void>
  fetchCategories: () => Promise<void>
  fetchByCategory: (slug: string) => Promise<void>
  fetchProductById: (id: string) => Promise<void>
}

export const useProductsStore = create<ProductsStore>((set, get) => ({
  products: [],
  categories: [],
  categoryProducts: [],
  currentProduct: null,
  loading: false,
  productLoading: false,
  error: null,

  fetchProducts: async () => {
    if (get().products.length > 0) return
    set({ loading: true, error: null })
    try {
      const res = await fetch('https://dummyjson.com/products?limit=60')
      if (!res.ok) throw new Error('errors.loadProducts')
      const data: { products: Product[] } = await res.json()
      set({ products: data.products || [] })
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'errors.loadProducts' })
    } finally {
      set({ loading: false })
    }
  },

  fetchCategories: async () => {
    if (get().categories.length > 0) return
    try {
      const res = await fetch('https://dummyjson.com/products/categories')
      if (!res.ok) return
      const data: Category[] = await res.json()
      set({ categories: data || [] })
    } catch {
      set({ categories: [] })
    }
  },

  fetchByCategory: async (slug) => {
    set({ loading: true, error: null })
    try {
      const url =
        slug === 'all'
          ? 'https://dummyjson.com/products?limit=60'
          : `https://dummyjson.com/products/category/${encodeURIComponent(slug)}`
      const res = await fetch(url)
      if (!res.ok) throw new Error('errors.loadCategoryProducts')
      const data: { products: Product[] } = await res.json()
      set({ categoryProducts: data.products || [] })
    } catch (err) {
      set({
        categoryProducts: [],
        error: err instanceof Error ? err.message : 'errors.loadCategoryProducts',
      })
    } finally {
      set({ loading: false })
    }
  },

  fetchProductById: async (id) => {
    set({ productLoading: true, error: null, currentProduct: null })
    try {
      const res = await fetch(`https://dummyjson.com/products/${encodeURIComponent(id)}`)
      if (!res.ok) throw new Error('errors.productNotFound')
      const data: Product = await res.json()
      set({ currentProduct: data })
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'errors.productNotFound' })
    } finally {
      set({ productLoading: false })
    }
  },
}))