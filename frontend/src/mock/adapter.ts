import { AxiosError } from 'axios'
import type { AxiosAdapter, AxiosResponse } from 'axios'
import type {
  CartChanges, CartLine, CatalogQuery, Credentials, Order, OrderItem, Page, PageQuery,
  PasswordChange, Registration, User,
} from '../api/types'
import { categories, products } from './catalog'

export const demo = { email: 'demo@novashop.test', password: 'NovaShop123' }

type Account = User & { password_hash: string }
type CartRecord = Pick<CartLine, 'id' | 'product_id' | 'quantity' | 'selected'> & { user_id: number }
type OrderRecord = Order & { user_id: number }
interface Database {
  accounts: Account[]
  tokens: Record<string, number>
  cart: CartRecord[]
  orders: OrderRecord[]
  orderItems: Record<number, OrderItem[]>
  stock: Record<number, number>
  nextId: number
}

const key = 'nova.mock.data.v1'
const initial: Database = {
  accounts: [], tokens: {}, cart: [], orders: [], orderItems: {}, stock: {}, nextId: 2,
}

class MockError extends Error {
  constructor(public status: number, message: string) { super(message) }
}
function fail(status: number, message: string): never { throw new MockError(status, message) }

function paginate<T>(items: T[], query: PageQuery): Page<T> {
  const page = Math.max(1, Math.floor(Number(query.page) || 1))
  const page_size = Math.min(100, Math.max(1, Math.floor(Number(query.page_size) || 20)))
  return { items: items.slice((page - 1) * page_size, page * page_size), total: items.length, page, page_size }
}

async function hash(password: string, email: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email + ':' + password))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function productWithStock(db: Database, id: number) {
  const product = products.find((item) => item.id === id)
  if (!product) fail(404, '商品不存在。')
  return { ...product, stock: db.stock[id] ?? product.stock }
}

function profile({ id, username, email }: Account): User { return { id, username, email } }
function orderSummary({ user_id, ...order }: OrderRecord): Order { return order }

function cartItem(db: Database, { id, product_id, quantity, selected }: CartRecord): CartLine {
  const { name, image, price, stock } = productWithStock(db, product_id)
  return { id, product_id, quantity, selected, name, image, price, stock }
}

function verifyQuantity(quantity: number, stock: number) {
  if (!Number.isInteger(quantity) || quantity < 1) fail(422, '数量必须为正整数。')
  if (quantity > stock) fail(409, '商品库存不足，请调整数量。')
}

export const mockAdapter: AxiosAdapter = async (config) => {
  await new Promise((resolve) => setTimeout(resolve, config.method === 'get' ? 140 : 90))
  const respond = (data: unknown, status = 200): AxiosResponse => ({ data, status, statusText: String(status), headers: {}, config })
  const path = config.url ?? ''
  const method = config.method
  const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data
  const query: CatalogQuery = config.params ?? {}
  const token = String(config.headers.get('Authorization') ?? '').replace(/^Bearer /i, '')
  const read = (): Database => JSON.parse(localStorage.getItem(key) ?? 'null') ?? structuredClone(initial)
  const save = (db: Database) => localStorage.setItem(key, JSON.stringify(db))
  const success = (message: string) => respond({ message })

  try {
    // Compute hashes before reading storage so the read/write transaction stays synchronous.
    let passwordHash = ''
    let newPasswordHash = ''
    if (path === '/auth/login' || path === '/auth/register') {
      const values = body as Credentials
      passwordHash = await hash(values.password, values.email.trim().toLowerCase())
      if (values.email.trim().toLowerCase() === demo.email) {
        const demoHash = await hash(demo.password, demo.email)
        const latest = read()
        if (!latest.accounts.some((account) => account.id === 1)) {
          latest.accounts.push({ id: 1, username: 'Nova 体验用户', email: demo.email, password_hash: demoHash })
          save(latest)
        }
      }
    }
    if (path === '/users/me/password') {
      const snapshot = read()
      const email = snapshot.accounts.find((account) => account.id === snapshot.tokens[token])?.email
      if (!email) fail(401, '请重新登录。')
      const values = body as PasswordChange
      ;[passwordHash, newPasswordHash] = await Promise.all([hash(values.old_password, email), hash(values.new_password, email)])
    }

    const db = read()
    if (path === '/categories' && method === 'get') return respond(categories)
    if (path === '/products' && method === 'get') {
      const keyword = query.keyword?.trim().toLowerCase() ?? ''
      const matches = products.filter((item) =>
        (!query.category_id || item.category_id === Number(query.category_id))
        && (!keyword || item.name.toLowerCase().includes(keyword)))
      return respond(paginate(matches.map(({ description, ...item }) => ({ ...item, stock: db.stock[item.id] ?? item.stock })), query))
    }
    const productMatch = path.match(/^\/products\/(\d+)$/)
    if (productMatch && method === 'get') return respond(productWithStock(db, Number(productMatch[1])))

    if (path === '/auth/register' && method === 'post') {
      const input = body as Registration
      const username = input.username.trim()
      const email = input.email.trim().toLowerCase()
      if (!username || !/^\S+@\S+\.\S+$/.test(email) || input.password.length < 8) fail(422, '请检查注册信息。')
      if (db.accounts.some((account) => account.email === email)) fail(409, '该邮箱已注册。')
      db.accounts.push({ id: db.nextId++, username, email, password_hash: passwordHash })
      save(db)
      return success('注册成功。')
    }
    if (path === '/auth/login' && method === 'post') {
      const email = String(body.email).trim().toLowerCase()
      const account = db.accounts.find((entry) => entry.email === email && entry.password_hash === passwordHash)
      if (!account) fail(401, '邮箱或密码不正确。')
      const access_token = 'mock-' + crypto.randomUUID()
      db.tokens[access_token] = account.id
      save(db)
      return respond({ access_token, token_type: 'bearer' })
    }

    const account = db.accounts.find((entry) => entry.id === db.tokens[token])
    if (!account) fail(401, '请重新登录。')

    if (path === '/users/me' && method === 'get') return respond(profile(account))
    if (path === '/users/me' && method === 'put') {
      const username = String(body.username ?? '').trim()
      if (!username || username.length > 40) fail(422, '请输入 1 至 40 个字符的用户名。')
      account.username = username
      save(db)
      return respond(profile(account))
    }
    if (path === '/users/me/password' && method === 'put') {
      if (account.password_hash !== passwordHash) fail(422, '原密码不正确。')
      if (body.new_password.length < 8) fail(422, '新密码至少需要 8 个字符。')
      account.password_hash = newPasswordHash
      for (const [activeToken, userId] of Object.entries(db.tokens)) {
        if (userId === account.id) delete db.tokens[activeToken]
      }
      save(db)
      return success('密码已修改，请重新登录。')
    }

    const ownedCart = db.cart.filter((item) => item.user_id === account.id)
    if (path === '/cart/items' && method === 'get') return respond(ownedCart.map((item) => cartItem(db, item)))
    if (path === '/cart/items' && method === 'post') {
      const { product_id, quantity } = body as { product_id: number; quantity: number }
      const { stock } = productWithStock(db, product_id)
      verifyQuantity(quantity, stock)
      const existing = ownedCart.find((item) => item.product_id === product_id)
      if (existing) {
        verifyQuantity(existing.quantity + quantity, stock)
        existing.quantity += quantity
      } else {
        db.cart.push({ id: db.nextId++, user_id: account.id, product_id, quantity, selected: true })
      }
      save(db)
      return success('已加入购物车。')
    }

    const cartMatch = path.match(/^\/cart\/items\/(\d+)$/)
    if (cartMatch) {
      const item = ownedCart.find((line) => line.id === Number(cartMatch[1]))
      if (!item) fail(404, '购物车商品不存在。')
      if (method === 'patch') {
        const changes = body as CartChanges
        if (changes.quantity !== undefined) {
          verifyQuantity(changes.quantity, productWithStock(db, item.product_id).stock)
          item.quantity = changes.quantity
        }
        if (typeof changes.selected === 'boolean') item.selected = changes.selected
        save(db)
        return success('购物车已更新。')
      }
      if (method === 'delete') {
        db.cart = db.cart.filter((line) => line.id !== item.id)
        save(db)
        return success('已移除商品。')
      }
    }

    if (path === '/orders' && method === 'get') {
      return respond(paginate(db.orders.filter((order) => order.user_id === account.id).map(orderSummary), query))
    }
    if (path === '/orders' && method === 'post') {
      const ids = new Set<number>(body.cart_item_ids)
      const lines = ownedCart.filter((item) => ids.has(item.id))
      if (!ids.size || lines.length !== ids.size) fail(409, '购物车商品已变更，请重新选择。')
      const snapshots = lines.map((line) => cartItem(db, line))
      snapshots.forEach((line) => verifyQuantity(line.quantity, line.stock))
      const id = db.nextId++
      const order: OrderRecord = {
        id, user_id: account.id, order_no: `NS${new Date().toISOString().slice(0, 10).replaceAll('-', '')}${String(id).padStart(5, '0')}`,
        status: 'pending', created_at: new Date().toISOString(),
        total_amount: snapshots.reduce((cents, item) => cents + Math.round(item.price * 100) * item.quantity, 0) / 100,
      }
      db.orderItems[id] = snapshots.map((item) => ({
        id: db.nextId++, product_id: item.product_id, product_name: item.name, unit_price: item.price, quantity: item.quantity,
      }))
      snapshots.forEach((item) => { db.stock[item.product_id] = item.stock - item.quantity })
      db.orders.unshift(order)
      db.cart = db.cart.filter((item) => !ids.has(item.id))
      save(db)
      return respond(orderSummary(order), 201)
    }

    const orderMatch = path.match(/^\/orders\/(\d+)(?:\/(items|cancel))?$/)
    if (orderMatch) {
      const order = db.orders.find((item) => item.id === Number(orderMatch[1]) && item.user_id === account.id)
      if (!order) fail(404, '订单不存在。')
      const action = orderMatch[2]
      if (!action && method === 'get') return respond(orderSummary(order))
      if (action === 'items' && method === 'get') return respond(db.orderItems[order.id])
      if (action === 'cancel' && method === 'post') {
        if (order.status !== 'pending') fail(409, '当前订单无法取消。')
        for (const item of db.orderItems[order.id]) {
          db.stock[item.product_id] = productWithStock(db, item.product_id).stock + item.quantity
        }
        order.status = 'cancelled'
        save(db)
        return success('订单已取消。')
      }
    }
    fail(404, '接口不存在。')
  } catch (error) {
    if (error instanceof MockError) {
      const response = respond({ detail: error.message }, error.status)
      throw new AxiosError(error.message, 'ERR_BAD_REQUEST', config, undefined, response)
    }
    throw error
  }
}
