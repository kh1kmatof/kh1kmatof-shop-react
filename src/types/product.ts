export interface ProductReview {
  id?: number
  orderId?: number | null
  rating: number
  comment: string
  date: string
  reviewerName: string
  reviewerEmail?: string
  isUserReview?: boolean
}

export interface Product {
  id: number
  title: string
  description: string
  category: string
  price: number
  discountPercentage: number
  rating: number
  stock: number
  brand?: string
  sku?: string
  warrantyInformation?: string
  shippingInformation?: string
  returnPolicy?: string
  thumbnail: string
  images: string[]
  reviews?: ProductReview[]
}

export interface Category {
  slug: string
  name: string
  url: string
}

export interface BasketItem extends Product {
  quantity: number
  selected: boolean
}

export interface Order {
  orderId: number
  date: string
  status: string
  total: number
  oldTotal: number
  discount: number
  items: BasketItem[]
}