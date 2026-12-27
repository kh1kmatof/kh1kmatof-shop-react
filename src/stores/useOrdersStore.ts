import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { BasketItem, Order, Product, ProductReview } from '../types/product'

interface AddOrderPayload {
  items: BasketItem[]
  total: number
  oldTotal: number
  discount: number
}

interface AddReviewPayload {
  orderId?: number | null
  reviewerName?: string
  rating: number
  comment: string
}

interface OrdersStore {
  orders: Order[]
  customReviews: Record<string, ProductReview[]>
  addOrder: (payload: AddOrderPayload) => Order
  addReview: (productId: number, payload: AddReviewPayload) => ProductReview
  getReviewsByProduct: (productId: number) => ProductReview[]
  getOrderItemReview: (orderId: number, productId: number) => ProductReview | null
  getPurchasedCount: (productId: number) => number
  getAvailableStock: (product: Product | null) => number
  clearOrders: () => void
}

export const useOrdersStore = create<OrdersStore>()(
  persist(
    (set, get) => ({
      orders: [],
      customReviews: {},

      addOrder: ({ items, total, oldTotal, discount }) => {
        const newOrder: Order = {
          orderId: get().orders.length + 1,
          date: new Date().toISOString(),
          status: 'delivered',
          total,
          oldTotal,
          discount,
          items: items.map((item) => ({ ...item })),
        }
        set((state) => ({ orders: [newOrder, ...state.orders] }))
        return newOrder
      },

      addReview: (productId, { orderId, reviewerName, rating, comment }) => {
        const key = String(productId)
        const review: ProductReview = {
          id: Date.now(),
          orderId: orderId ?? null,
          reviewerName: reviewerName?.trim() || 'kh1kmatof',
          rating,
          comment: comment.trim(),
          date: new Date().toISOString(),
          isUserReview: true,
        }

        set((state) => ({
          customReviews: {
            ...state.customReviews,
            [key]: [review, ...(state.customReviews[key] || [])],
          },
        }))
        return review
      },

      getReviewsByProduct: (productId) => {
        return get().customReviews[String(productId)] || []
      },

      getOrderItemReview: (orderId, productId) => {
        const list = get().getReviewsByProduct(productId)
        return list.find((r) => r.orderId === orderId) || null
      },

      getPurchasedCount: (productId) => {
        return get().orders.reduce((total, order) => {
          const found = order.items.find((item) => item.id === productId)
          return total + (found ? Number(found.quantity) : 0)
        }, 0)
      },

      getAvailableStock: (product) => {
        if (!product) return 0
        const initialStock = Number(product.stock) || 0
        const bought = get().getPurchasedCount(product.id)
        return Math.max(0, initialStock - bought)
      },

      clearOrders: () => set({ orders: [], customReviews: {} }),
    }),
    { name: 'react_market_orders' },
  ),
)