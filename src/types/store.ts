export type Category =
  | "All"
  | "Atta & Rice"
  | "Oil & Refine"
  | "Sabun & Care"
  | "Dairy & Chai"
  | "Snacks"

export interface ProductVariant {
  label: string
  price: number
  mrp: number
}

export interface Product {
  id: string
  name: string
  unit: string
  price: number
  mrp: number
  category: Exclude<Category, "All">
  rating: number
  reviews: number
  description: string
  section?: "bestseller" | "trending"
  variants: ProductVariant[]
}

export interface NearbyStore {
  id: string
  name: string
  address: string
  distance: string
  eta: string
  image: string
}

export type CartMap = Record<string, number>
export type NavTab = "home" | "categories" | "favorites" | "account"
export type FulfillmentType = "delivery" | "pickup"
export type PaymentPreference = "cod" | "upi" | "khata"

export interface CustomerProfile {
  name: string
  phone: string
  email: string
}

export interface OrderItem {
  name: string
  quantity: number
  price: number
}

export interface OrderRecord {
  id: string
  createdAt: string
  itemCount: number
  subtotal: number
  deliveryFee: number
  total: number
  fulfillment: FulfillmentType
  address: string
  note?: string
  items: OrderItem[]
}
