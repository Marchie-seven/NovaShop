
import { http } from './http'

import type {
  CartChanges,
  CartItem,
  CatalogQuery,
  Category,
  Credentials,
  Message,
  Order,
  OrderItem,
  Page,
  PageQuery,
  PasswordChange,
  Product,
  ProductDetail,
  Registration,
  Token,
  User,
} from './types'

// ==================== 用户认证 ====================

export const authApi = {
  // 登录
  login: (body: Credentials) =>
    http.post<Token>('/auth/login', body).then((r) => r.data),

  // 注册
  register: (body: Registration) =>
    http.post<Message>('/auth/register', body).then((r) => r.data),
}

// ==================== 用户信息 ====================

export const userApi = {
  // 获取当前用户信息
  me: () =>
    http.get<User>('/auth/me').then((r) => r.data),

  // 修改用户名
  update: (body: Pick<User, 'username'>) =>
    http.put<User>('/auth/username', body).then((r) => r.data),

  // 修改密码
  password: (body: PasswordChange) =>
    http.put<Message>('/auth/password', body).then((r) => r.data),
}

// ==================== 商品模块 ====================

export const catalogApi = {
  // 获取商品分类
  categories: () =>
    http.get<{ categories: Category[] }>('/products/categories')
      .then((r) => r.data.categories),

  // 获取商品列表
  list: (params: CatalogQuery) =>
    http.get<Page<Product>>('/products/', { params })
      .then((r) => r.data),

  // 获取商品详情
  detail: (id: number) =>
    http.get<ProductDetail>(`/products/${id}`)
      .then((r) => r.data),
}

// ==================== 购物车模块 ====================

export const cartApi = {
  // 获取购物车列表
  list: () =>
    http.get<CartItem[]>('/cart/items').then((r) => r.data),

  // 添加购物车商品
  add: (product_id: number, quantity: number) =>
    http.post<Message>('/cart/items', {
      product_id,
      quantity,
    }).then((r) => r.data),

  // 修改购物车商品数量
  update: (id: number, body: CartChanges) =>
    http.patch<Message>(`/cart/items/${id}`, body)
      .then((r) => r.data),

  // 删除购物车商品
  remove: (id: number) =>
    http.delete<Message>(`/cart/items/${id}`).then((r) => r.data),
}

// ==================== 订单模块 ====================

export const orderApi = {
  // 创建订单
  create: (cart_item: number[]) =>
    http.post<Order>('/orders/', {
      cart_item,
    }).then((r) => r.data),

  // 获取订单列表
  list: (params: PageQuery) =>
    http.get<Page<Order>>('/orders', { params })
      .then((r) => r.data),

  // 获取订单详情
  detail: (id: number) =>
    http.get<Order>(`/orders/${id}`).then((r) => r.data),

  // 获取订单商品明细
  items: (id: number) =>
    http.get<OrderItem[]>(`/orders/${id}/items`)
      .then((r) => r.data),

  // 取消订单
  cancel: (id: number) =>
    http.post<Message>(`/orders/${id}/cancel`).then((r) => r.data),
}
