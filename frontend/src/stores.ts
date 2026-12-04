import { defineStore } from 'pinia'
import { authApi, cartApi, catalogApi } from './api'
import { session } from './api/http'
import type { CartLine, Category, Credentials } from './api/types'

type CartEntry = CartLine & { selectionIsLocal?: boolean }

export const useAuth = defineStore('auth', {
  state: () => ({ authenticated: Boolean(session.get()) }),
  actions: {
    async login(values: Credentials) {
      const response = await authApi.login(values)
      session.set(response.access_token)
      this.authenticated = true
    },
    logout() {
      session.clear()
      this.authenticated = false
    },
  },
})

export const useCart = defineStore('cart', {
  state: () => ({ items: [] as CartEntry[], revision: 0 }),
  getters: { count: (state) => state.items.reduce((sum, item) => sum + item.quantity, 0) },
  actions: {
    async load() {
      if (!session.get()) return
      const revision = ++this.revision
      const items = await cartApi.list()
      if (revision !== this.revision || !session.get()) return

      const previousSelection = new Map(this.items.map((item) => [item.id, item.selected]))
      const entries = items.map((item): CartEntry => {
        if (!('product' in item)) return item
        const { id, quantity, product } = item
        return {
          id,
          quantity,
          product_id: product.id,
          name: product.name,
          price: product.price,
          stock: product.stock,
          image: product.image,
          selected: previousSelection.get(id) ?? true,
          selectionIsLocal: true,
        }
      })
      if (entries.some((item) => !Number.isSafeInteger(item.product_id) || item.product_id <= 0)) {
        throw new Error('购物车商品编号无效，请重试。')
      }
      this.items = entries
    },
    clear() {
      this.revision++
      this.items = []
    },
  },
})

export const useCatalog = defineStore('catalog', {
  state: () => ({ categories: [] as Category[], loading: true, error: '' }),
  actions: {
    async loadCategories() {
      this.loading = true
      this.error = ''
      try {
        this.categories = await catalogApi.categories()
      } catch (cause) {
        this.error = cause instanceof Error ? cause.message : '无法加载商品分类。'
      } finally {
        this.loading = false
      }
    },
  },
})
