export interface Page<T> {
  items: T[]
  total: number
  page: number
  page_size: number
}

export interface PageQuery {
  page?: number
  page_size?: number
}

export interface CatalogQuery extends PageQuery {
  category_id?: number
  keyword?: string
}

export interface Category { id: number; name: string }
export interface Product {
  id: number
  name: string
  price: number
  stock: number
  category_id: number
  image: string
}
export interface ProductDetail extends Product { description: string }

export interface Credentials { email: string; password: string }
export interface Registration extends Credentials { username: string }
export interface User { id: number; username: string; email: string }
export interface Token { access_token: string; token_type: string }
export interface Message { message: string }
export interface PasswordChange { old_password: string; new_password: string }

export interface CartLine {
  id: number
  product_id: number
  name: string
  image: string
  price: number
  stock: number
  quantity: number
  selected: boolean
}
export type CartItem = CartLine | {
  id: number
  quantity: number
  product: Product
}
export type CartChanges = Partial<Pick<CartLine, 'quantity' | 'selected'>>

export type OrderStatus = 'pending' | 'cancelled'
export interface Order {
  id: number
  order_no: string
  status: OrderStatus
  total_amount: number
  created_at: string
}
export interface OrderItem {
  id: number
  product_id: number
  product_name: string
  unit_price: number
  quantity: number
}
